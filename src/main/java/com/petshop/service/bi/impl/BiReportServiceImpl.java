package com.petshop.service.bi.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.BiReportDTO;
import com.petshop.dto.ReportShareConfig;
import com.petshop.entity.BiReport;
import com.petshop.entity.BiReportTemplate;
import com.petshop.entity.ScheduledTask;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.BiReportMapper;
import com.petshop.mapper.BiReportTemplateMapper;
import com.petshop.mapper.ScheduledTaskMapper;
import com.petshop.service.bi.BiReportService;
import com.petshop.util.csv.CsvExportUtil;
import com.petshop.util.excel.ExcelExportUtil;
import com.petshop.util.pdf.PdfExportUtil;
import org.springframework.beans.BeanUtils;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class BiReportServiceImpl extends ServiceImpl<BiReportMapper, BiReport> implements BiReportService {

    private final BiReportTemplateMapper biReportTemplateMapper;
    private final ScheduledTaskMapper scheduledTaskMapper;

    private static final Map<Long, String> SHARE_TOKEN_MAP = new ConcurrentHashMap<>();

    public BiReportServiceImpl(BiReportTemplateMapper biReportTemplateMapper,
                               ScheduledTaskMapper scheduledTaskMapper) {
        this.biReportTemplateMapper = biReportTemplateMapper;
        this.scheduledTaskMapper = scheduledTaskMapper;
    }

    @Override
    public IPage<BiReport> getReports(Page<BiReport> page, String reportType, String businessDomain, String keyword) {
        LambdaQueryWrapper<BiReport> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(reportType)) {
            wrapper.eq(BiReport::getReportType, reportType);
        }

        if (StringUtils.hasText(businessDomain)) {
            wrapper.eq(BiReport::getBusinessDomain, businessDomain);
        }

        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w
                .like(BiReport::getReportName, keyword)
                .or()
                .like(BiReport::getDescription, keyword)
                .or()
                .like(BiReport::getCreatorName, keyword)
            );
        }

        wrapper.orderByDesc(BiReport::getCreatedAt);

        return page(page, wrapper);
    }

    @Override
    public BiReport getReportById(Long id) {
        BiReport report = getById(id);
        if (report == null) {
            throw new BusinessException("报表不存在");
        }

        report.setViewCount(report.getViewCount() != null ? report.getViewCount() + 1 : 1);
        updateById(report);

        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BiReport createReport(BiReportDTO reportDTO) {
        BiReport report = new BiReport();
        BeanUtils.copyProperties(reportDTO, report);

        report.setStatus("draft");
        report.setCreatedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        report.setViewCount(0);
        report.setShareCount(0);

        save(report);
        return report;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public BiReport updateReport(Long id, BiReportDTO reportDTO) {
        BiReport existingReport = getById(id);
        if (existingReport == null) {
            throw new BusinessException("报表不存在");
        }

        BeanUtils.copyProperties(reportDTO, existingReport, "id", "createdAt", "viewCount", "shareCount");
        existingReport.setUpdatedAt(LocalDateTime.now());

        updateById(existingReport);
        return existingReport;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteReport(Long id) {
        BiReport report = getById(id);
        if (report == null) {
            throw new BusinessException("报表不存在");
        }

        removeById(id);

        LambdaQueryWrapper<ScheduledTask> taskWrapper = new LambdaQueryWrapper<>();
        taskWrapper.eq(ScheduledTask::getType, "REPORT_GENERATION")
                   .like(ScheduledTask::getDescription, String.valueOf(id));
        scheduledTaskMapper.delete(taskWrapper);
    }

    @Override
    public List<BiReportTemplate> getReportTemplates(String templateType) {
        LambdaQueryWrapper<BiReportTemplate> wrapper = new LambdaQueryWrapper<>();

        if (StringUtils.hasText(templateType)) {
            wrapper.eq(BiReportTemplate::getTemplateType, templateType);
        }

        wrapper.orderByAsc(BiReportTemplate::getIsSystem)
               .orderByDesc(BiReportTemplate::getUsageCount);

        return biReportTemplateMapper.selectList(wrapper);
    }

    @Override
    public byte[] exportReportToExcel(Long id) throws IOException {
        BiReport report = getReportById(id);

        List<?> dataList = parseReportData(report.getData());
        if (dataList == null || dataList.isEmpty()) {
            throw new BusinessException("报表数据为空，无法导出");
        }

        Class<?> clazz = dataList.get(0).getClass();
        return ExcelExportUtil.exportToExcel(dataList, clazz, report.getReportName());
    }

    @Override
    public byte[] exportReportToPdf(Long id) throws IOException {
        BiReport report = getReportById(id);

        List<?> dataList = parseReportData(report.getData());

        Map<String, Object> reportData = new HashMap<>();
        reportData.put("title", report.getReportName());

        Map<String, String> reportInfo = new HashMap<>();
        reportInfo.put("报表类型", report.getReportType());
        reportInfo.put("业务域", report.getBusinessDomain());
        reportInfo.put("生成时间", LocalDateTime.now().format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        reportInfo.put("创建人", report.getCreatorName());

        reportData.put("reportInfo", reportInfo);
        reportData.put("tableData", dataList != null ? dataList : new ArrayList<>());

        return PdfExportUtil.exportToPdf(reportData, null);
    }

    @Override
    public byte[] exportReportToCsv(Long id) throws IOException {
        BiReport report = getReportById(id);

        List<?> dataList = parseReportData(report.getData());
        if (dataList == null || dataList.isEmpty()) {
            throw new BusinessException("报表数据为空，无法导出");
        }

        Class<?> clazz = dataList.get(0).getClass();
        return CsvExportUtil.exportToCsv(dataList, clazz);
    }

    @Override
    @Async
    public CompletableFuture<byte[]> exportReportToExcelAsync(Long id) {
        try {
            byte[] result = exportReportToExcel(id);
            return CompletableFuture.completedFuture(result);
        } catch (IOException e) {
            CompletableFuture<byte[]> future = new CompletableFuture<>();
            future.completeExceptionally(e);
            return future;
        }
    }

    @Override
    @Async
    public CompletableFuture<byte[]> exportReportToPdfAsync(Long id) {
        try {
            byte[] result = exportReportToPdf(id);
            return CompletableFuture.completedFuture(result);
        } catch (IOException e) {
            CompletableFuture<byte[]> future = new CompletableFuture<>();
            future.completeExceptionally(e);
            return future;
        }
    }

    @Override
    @Async
    public CompletableFuture<byte[]> exportReportToCsvAsync(Long id) {
        try {
            byte[] result = exportReportToCsv(id);
            return CompletableFuture.completedFuture(result);
        } catch (IOException e) {
            CompletableFuture<byte[]> future = new CompletableFuture<>();
            future.completeExceptionally(e);
            return future;
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String shareReport(Long id, ReportShareConfig shareConfig) {
        BiReport report = getById(id);
        if (report == null) {
            throw new BusinessException("报表不存在");
        }

        String shareToken = UUID.randomUUID().toString().replace("-", "");

        SHARE_TOKEN_MAP.put(id, shareToken);

        report.setShareCount(report.getShareCount() != null ? report.getShareCount() + 1 : 1);
        updateById(report);

        return shareToken;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void scheduleReportGeneration(Long reportId, String cronExpression) {
        BiReport report = getById(reportId);
        if (report == null) {
            throw new BusinessException("报表不存在");
        }

        ScheduledTask task = new ScheduledTask();
        task.setName("报表生成：" + report.getReportName());
        task.setType("REPORT_GENERATION");
        task.setCronExpression(cronExpression);
        task.setDescription("定期生成报表，报表 ID: " + reportId);
        task.setStatus("enabled");
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());

        calculateNextExecuteTime(task);

        scheduledTaskMapper.insert(task);
    }

    private void calculateNextExecuteTime(ScheduledTask task) {
        try {
            org.quartz.CronExpression cronExpr = new org.quartz.CronExpression(task.getCronExpression());
            Date nextTime = cronExpr.getNextValidTimeAfter(new Date());
            if (nextTime != null) {
                task.setNextExecuteTime(LocalDateTime.ofInstant(nextTime.toInstant(), java.time.ZoneId.systemDefault()));
            }
        } catch (Exception e) {
            task.setNextExecuteTime(LocalDateTime.now().plusDays(1));
        }
    }

    @SuppressWarnings("unchecked")
    private List<?> parseReportData(String data) {
        if (!StringUtils.hasText(data)) {
            return new ArrayList<>();
        }

        try {
            com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
            return objectMapper.readValue(data, List.class);
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    public static boolean validateShareToken(Long reportId, String token) {
        String storedToken = SHARE_TOKEN_MAP.get(reportId);
        return token != null && token.equals(storedToken);
    }

    public static void removeShareToken(Long reportId) {
        SHARE_TOKEN_MAP.remove(reportId);
    }
}
