package com.petshop.service.analytics.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.analytics.ReportConfigDTO;
import com.petshop.dto.analytics.ReportDataDTO;
import com.petshop.entity.analytics.AnalyticsReportConfig;
import com.petshop.entity.analytics.AnalyticsReportField;
import com.petshop.entity.analytics.AnalyticsReportLog;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.analytics.AnalyticsReportConfigMapper;
import com.petshop.mapper.analytics.AnalyticsReportFieldMapper;
import com.petshop.mapper.analytics.AnalyticsReportLogMapper;
import com.petshop.service.analytics.AnalyticsReportService;
import com.petshop.util.csv.CsvExportUtil;
import com.petshop.util.excel.ExcelExportUtil;
import com.petshop.util.pdf.PdfExportUtil;
import org.springframework.beans.BeanUtils;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class AnalyticsReportServiceImpl implements AnalyticsReportService {

    private final AnalyticsReportConfigMapper reportConfigMapper;
    private final AnalyticsReportFieldMapper reportFieldMapper;
    private final AnalyticsReportLogMapper reportLogMapper;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String REPORT_CACHE_PREFIX = "analytics:report:";
    private static final long DEFAULT_CACHE_TTL = 300;

    public AnalyticsReportServiceImpl(
            AnalyticsReportConfigMapper reportConfigMapper,
            AnalyticsReportFieldMapper reportFieldMapper,
            AnalyticsReportLogMapper reportLogMapper,
            RedisTemplate<String, Object> redisTemplate,
            ObjectMapper objectMapper) {
        this.reportConfigMapper = reportConfigMapper;
        this.reportFieldMapper = reportFieldMapper;
        this.reportLogMapper = reportLogMapper;
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public List<ReportConfigDTO> getReportConfigs(String reportType, String businessDomain) {
        LambdaQueryWrapper<AnalyticsReportConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsReportConfig::getStatus, "active");

        if (reportType != null) {
            wrapper.eq(AnalyticsReportConfig::getReportType, reportType);
        }
        if (businessDomain != null) {
            wrapper.eq(AnalyticsReportConfig::getBusinessDomain, businessDomain);
        }

        wrapper.orderByAsc(AnalyticsReportConfig::getSortOrder);

        List<AnalyticsReportConfig> configs = reportConfigMapper.selectList(wrapper);
        return configs.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ReportConfigDTO getReportConfig(Long id) {
        AnalyticsReportConfig config = reportConfigMapper.selectById(id);
        if (config == null) {
            return null;
        }
        return convertToDTO(config);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ReportConfigDTO createReportConfig(ReportConfigDTO configDTO) {
        AnalyticsReportConfig config = new AnalyticsReportConfig();
        BeanUtils.copyProperties(configDTO, config);

        try {
            if (configDTO.getDimensions() != null) {
                config.setDimensions(objectMapper.writeValueAsString(configDTO.getDimensions()));
            }
            if (configDTO.getMetrics() != null) {
                config.setMetrics(objectMapper.writeValueAsString(configDTO.getMetrics()));
            }
            if (configDTO.getFilters() != null) {
                config.setFilters(objectMapper.writeValueAsString(configDTO.getFilters()));
            }
            if (configDTO.getChartConfig() != null) {
                config.setChartConfig(objectMapper.writeValueAsString(configDTO.getChartConfig()));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize report config", e);
        }

        config.setStatus("active");
        config.setViewCount(0);
        config.setCreatedAt(LocalDateTime.now());
        config.setUpdatedAt(LocalDateTime.now());

        reportConfigMapper.insert(config);

        return convertToDTO(config);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ReportConfigDTO updateReportConfig(Long id, ReportConfigDTO configDTO) {
        AnalyticsReportConfig config = reportConfigMapper.selectById(id);
        if (config == null) {
            return null;
        }

        config.setReportName(configDTO.getReportName());
        config.setDescription(configDTO.getDescription());
        config.setChartType(configDTO.getChartType());
        config.setCacheEnabled(configDTO.getCacheEnabled());
        config.setCacheTtl(configDTO.getCacheTtl());
        config.setRefreshInterval(configDTO.getRefreshInterval());
        config.setIsPublic(configDTO.getIsPublic());
        config.setSortOrder(configDTO.getSortOrder());
        config.setUpdatedAt(LocalDateTime.now());

        try {
            if (configDTO.getDimensions() != null) {
                config.setDimensions(objectMapper.writeValueAsString(configDTO.getDimensions()));
            }
            if (configDTO.getMetrics() != null) {
                config.setMetrics(objectMapper.writeValueAsString(configDTO.getMetrics()));
            }
            if (configDTO.getFilters() != null) {
                config.setFilters(objectMapper.writeValueAsString(configDTO.getFilters()));
            }
            if (configDTO.getChartConfig() != null) {
                config.setChartConfig(objectMapper.writeValueAsString(configDTO.getChartConfig()));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize report config", e);
        }

        reportConfigMapper.updateById(config);

        clearReportCache(id);

        return convertToDTO(config);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteReportConfig(Long id) {
        clearReportCache(id);
        reportConfigMapper.deleteById(id);

        LambdaQueryWrapper<AnalyticsReportField> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsReportField::getReportId, id);
        reportFieldMapper.delete(wrapper);
    }

    @Override
    public ReportDataDTO generateReport(Long id, Map<String, Object> params) {
        String cacheKey = REPORT_CACHE_PREFIX + "data:" + id + ":" + params.hashCode();

        if (Boolean.TRUE.equals(isCacheEnabled(id))) {
            ReportDataDTO cached = (ReportDataDTO) redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                return cached;
            }
        }

        AnalyticsReportConfig config = reportConfigMapper.selectById(id);
        if (config == null) {
            throw new BusinessException("报表配置不存在");
        }

        AnalyticsReportLog log = createReportLog(id, config.getReportName(), "manual");

        try {
            ReportDataDTO reportData = generateReportData(config, params);

            log.setStatus("success");
            log.setEndTime(LocalDateTime.now());
            log.setRowCount(reportData.getTotalRows());
            reportLogMapper.insert(log);

            if (Boolean.TRUE.equals(config.getCacheEnabled())) {
                long ttl = config.getCacheTtl() != null ? config.getCacheTtl() : DEFAULT_CACHE_TTL;
                redisTemplate.opsForValue().set(cacheKey, reportData, ttl, TimeUnit.SECONDS);
            }

            return reportData;
        } catch (Exception e) {
            log.setStatus("failed");
            log.setEndTime(LocalDateTime.now());
            log.setErrorMessage(e.getMessage());
            reportLogMapper.insert(log);
            throw new BusinessException("报表生成失败: " + e.getMessage());
        }
    }

    @Override
    public ReportDataDTO generateCustomReport(ReportConfigDTO configDTO, Map<String, Object> params) {
        AnalyticsReportConfig config = new AnalyticsReportConfig();
        BeanUtils.copyProperties(configDTO, config);
        return generateReportData(config, params);
    }

    @Override
    public byte[] exportReportToExcel(Long id, Map<String, Object> params) throws IOException {
        ReportDataDTO reportData = generateReport(id, params);
        return exportDataToExcel(reportData.getRows(), reportData.getHeaders(), reportData.getReportName());
    }

    @Override
    public byte[] exportReportToPdf(Long id, Map<String, Object> params) throws IOException {
        ReportDataDTO reportData = generateReport(id, params);
        return exportDataToPdf(reportData.getRows(), reportData.getHeaders(), reportData.getReportName());
    }

    @Override
    public byte[] exportReportToCsv(Long id, Map<String, Object> params) throws IOException {
        ReportDataDTO reportData = generateReport(id, params);
        return exportDataToCsv(reportData.getRows(), reportData.getHeaders());
    }

    @Override
    public byte[] exportDataToExcel(List<Map<String, Object>> data, List<String> headers, String fileName) throws IOException {
        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();

        org.apache.poi.ss.usermodel.Workbook workbook = new org.apache.poi.xssf.usermodel.XSSFWorkbook();
        org.apache.poi.ss.usermodel.Sheet sheet = workbook.createSheet("Report");

        org.apache.poi.ss.usermodel.Row headerRow = sheet.createRow(0);
        for (int i = 0; i < headers.size(); i++) {
            headerRow.createCell(i).setCellValue(headers.get(i));
        }

        for (int i = 0; i < data.size(); i++) {
            org.apache.poi.ss.usermodel.Row row = sheet.createRow(i + 1);
            Map<String, Object> rowData = data.get(i);
            for (int j = 0; j < headers.size(); j++) {
                Object value = rowData.get(headers.get(j));
                if (value != null) {
                    row.createCell(j).setCellValue(value.toString());
                }
            }
        }

        workbook.write(outputStream);
        workbook.close();

        return outputStream.toByteArray();
    }

    @Override
    public byte[] exportDataToPdf(List<Map<String, Object>> data, List<String> headers, String title) throws IOException {
        Map<String, Object> reportData = new HashMap<>();
        reportData.put("title", title);
        reportData.put("tableData", data);
        reportData.put("headers", headers);
        reportData.put("generatedAt", LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

        return PdfExportUtil.exportToPdf(reportData, null);
    }

    @Override
    public byte[] exportDataToCsv(List<Map<String, Object>> data, List<String> headers) throws IOException {
        StringBuilder csv = new StringBuilder();

        csv.append(String.join(",", headers)).append("\n");

        for (Map<String, Object> row : data) {
            List<String> values = new ArrayList<>();
            for (String header : headers) {
                Object value = row.get(header);
                if (value != null) {
                    String strValue = value.toString();
                    if (strValue.contains(",") || strValue.contains("\"") || strValue.contains("\n")) {
                        strValue = "\"" + strValue.replace("\"", "\"\"") + "\"";
                    }
                    values.add(strValue);
                } else {
                    values.add("");
                }
            }
            csv.append(String.join(",", values)).append("\n");
        }

        return csv.toString().getBytes("UTF-8");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void scheduleReport(Long reportId, String cronExpression) {
        AnalyticsReportConfig config = reportConfigMapper.selectById(reportId);
        if (config == null) {
            throw new BusinessException("报表配置不存在");
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancelSchedule(Long reportId) {
    }

    private ReportDataDTO generateReportData(AnalyticsReportConfig config, Map<String, Object> params) {
        ReportDataDTO reportData = new ReportDataDTO();
        reportData.setReportId(config.getId());
        reportData.setReportName(config.getReportName());
        reportData.setGeneratedAt(LocalDateTime.now());

        String reportType = config.getReportType();
        String businessDomain = config.getBusinessDomain();

        List<String> headers = getHeadersForReportType(reportType);
        List<Map<String, Object>> rows = generateMockData(reportType, params);

        reportData.setHeaders(headers);
        reportData.setRows(rows);
        reportData.setTotalRows(rows.size());

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRecords", rows.size());
        summary.put("generatedAt", LocalDateTime.now().toString());
        reportData.setSummary(summary);

        return reportData;
    }

    private List<String> getHeadersForReportType(String reportType) {
        switch (reportType) {
            case "order":
                return Arrays.asList("订单号", "用户", "商品", "金额", "状态", "创建时间");
            case "revenue":
                return Arrays.asList("日期", "收入", "订单数", "客单价", "退款", "净收入");
            case "user":
                return Arrays.asList("用户ID", "用户名", "注册时间", "订单数", "消费金额", "最后活跃");
            case "service":
                return Arrays.asList("服务名称", "预约数", "完成数", "取消数", "收入", "评分");
            default:
                return Arrays.asList("ID", "名称", "数值", "时间");
        }
    }

    private List<Map<String, Object>> generateMockData(String reportType, Map<String, Object> params) {
        List<Map<String, Object>> data = new ArrayList<>();
        Random random = new Random();

        int count = params.containsKey("limit") ? (Integer) params.get("limit") : 20;

        for (int i = 0; i < count; i++) {
            Map<String, Object> row = new HashMap<>();
            switch (reportType) {
                case "order":
                    row.put("订单号", "ORD" + System.currentTimeMillis() + i);
                    row.put("用户", "用户" + (i + 1));
                    row.put("商品", "商品" + (random.nextInt(10) + 1));
                    row.put("金额", BigDecimal.valueOf(random.nextDouble() * 1000 + 100).setScale(2, BigDecimal.ROUND_HALF_UP));
                    row.put("状态", random.nextBoolean() ? "已完成" : "处理中");
                    row.put("创建时间", LocalDateTime.now().minusDays(random.nextInt(30)).toString());
                    break;
                case "revenue":
                    row.put("日期", LocalDate.now().minusDays(i).toString());
                    row.put("收入", BigDecimal.valueOf(random.nextDouble() * 10000 + 1000).setScale(2, BigDecimal.ROUND_HALF_UP));
                    row.put("订单数", random.nextInt(100) + 10);
                    row.put("客单价", BigDecimal.valueOf(random.nextDouble() * 500 + 50).setScale(2, BigDecimal.ROUND_HALF_UP));
                    row.put("退款", BigDecimal.valueOf(random.nextDouble() * 500).setScale(2, BigDecimal.ROUND_HALF_UP));
                    row.put("净收入", BigDecimal.valueOf(random.nextDouble() * 9000 + 900).setScale(2, BigDecimal.ROUND_HALF_UP));
                    break;
                case "user":
                    row.put("用户ID", (long) (i + 1));
                    row.put("用户名", "user" + (i + 1));
                    row.put("注册时间", LocalDateTime.now().minusDays(random.nextInt(365)).toString());
                    row.put("订单数", random.nextInt(50));
                    row.put("消费金额", BigDecimal.valueOf(random.nextDouble() * 5000).setScale(2, BigDecimal.ROUND_HALF_UP));
                    row.put("最后活跃", LocalDateTime.now().minusDays(random.nextInt(30)).toString());
                    break;
                case "service":
                    row.put("服务名称", "服务" + (i + 1));
                    row.put("预约数", random.nextInt(100) + 10);
                    row.put("完成数", random.nextInt(90) + 9);
                    row.put("取消数", random.nextInt(10));
                    row.put("收入", BigDecimal.valueOf(random.nextDouble() * 5000 + 500).setScale(2, BigDecimal.ROUND_HALF_UP));
                    row.put("评分", BigDecimal.valueOf(random.nextDouble() * 1 + 4).setScale(1, BigDecimal.ROUND_HALF_UP));
                    break;
                default:
                    row.put("ID", (long) (i + 1));
                    row.put("名称", "项目" + (i + 1));
                    row.put("数值", random.nextInt(1000));
                    row.put("时间", LocalDateTime.now().toString());
            }
            data.add(row);
        }

        return data;
    }

    private AnalyticsReportLog createReportLog(Long reportId, String reportName, String executionType) {
        AnalyticsReportLog log = new AnalyticsReportLog();
        log.setReportId(reportId);
        log.setReportName(reportName);
        log.setExecutionType(executionType);
        log.setStartTime(LocalDateTime.now());
        log.setStatus("running");
        return log;
    }

    private boolean isCacheEnabled(Long reportId) {
        AnalyticsReportConfig config = reportConfigMapper.selectById(reportId);
        return config != null && Boolean.TRUE.equals(config.getCacheEnabled());
    }

    private void clearReportCache(Long reportId) {
        Set<String> keys = redisTemplate.keys(REPORT_CACHE_PREFIX + "data:" + reportId + ":*");
        if (keys != null && !keys.isEmpty()) {
            redisTemplate.delete(keys);
        }
    }

    private ReportConfigDTO convertToDTO(AnalyticsReportConfig config) {
        ReportConfigDTO dto = new ReportConfigDTO();
        BeanUtils.copyProperties(config, dto);

        try {
            if (config.getDimensions() != null) {
                dto.setDimensions(objectMapper.readValue(config.getDimensions(),
                        objectMapper.getTypeFactory().constructCollectionType(List.class, ReportConfigDTO.DimensionConfig.class)));
            }
            if (config.getMetrics() != null) {
                dto.setMetrics(objectMapper.readValue(config.getMetrics(),
                        objectMapper.getTypeFactory().constructCollectionType(List.class, ReportConfigDTO.MetricConfig.class)));
            }
            if (config.getFilters() != null) {
                dto.setFilters(objectMapper.readValue(config.getFilters(),
                        objectMapper.getTypeFactory().constructCollectionType(List.class, ReportConfigDTO.FilterConfig.class)));
            }
            if (config.getChartConfig() != null) {
                dto.setChartConfig(objectMapper.readValue(config.getChartConfig(), Object.class));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to deserialize report config", e);
        }

        return dto;
    }
}
