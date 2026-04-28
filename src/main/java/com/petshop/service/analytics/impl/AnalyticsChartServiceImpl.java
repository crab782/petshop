package com.petshop.service.analytics.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.analytics.ChartDataDTO;
import com.petshop.dto.analytics.DashboardDTO;
import com.petshop.entity.analytics.AnalyticsChartConfig;
import com.petshop.entity.analytics.AnalyticsDashboardConfig;
import com.petshop.mapper.analytics.AnalyticsChartConfigMapper;
import com.petshop.mapper.analytics.AnalyticsDashboardConfigMapper;
import com.petshop.service.analytics.AnalyticsChartService;
import org.springframework.beans.BeanUtils;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class AnalyticsChartServiceImpl implements AnalyticsChartService {

    private final AnalyticsChartConfigMapper chartConfigMapper;
    private final AnalyticsDashboardConfigMapper dashboardConfigMapper;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String CHART_CACHE_PREFIX = "analytics:chart:";
    private static final String DASHBOARD_CACHE_PREFIX = "analytics:dashboard:";

    public AnalyticsChartServiceImpl(
            AnalyticsChartConfigMapper chartConfigMapper,
            AnalyticsDashboardConfigMapper dashboardConfigMapper,
            RedisTemplate<String, Object> redisTemplate,
            ObjectMapper objectMapper) {
        this.chartConfigMapper = chartConfigMapper;
        this.dashboardConfigMapper = dashboardConfigMapper;
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public ChartDataDTO getChartData(String chartCode, Map<String, Object> params) {
        String cacheKey = CHART_CACHE_PREFIX + chartCode + ":" + params.hashCode();

        ChartDataDTO cached = (ChartDataDTO) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        LambdaQueryWrapper<AnalyticsChartConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsChartConfig::getChartCode, chartCode);
        wrapper.eq(AnalyticsChartConfig::getStatus, "active");

        AnalyticsChartConfig config = chartConfigMapper.selectOne(wrapper);
        if (config == null) {
            return null;
        }

        ChartDataDTO chartData = new ChartDataDTO();
        chartData.setChartCode(chartCode);
        chartData.setChartType(config.getChartType());
        chartData.setTitle(config.getChartName());
        chartData.setDataTime(LocalDateTime.now());

        try {
            chartData.setChartConfig(objectMapper.readValue(config.getChartConfig(), Object.class));
        } catch (Exception e) {
            chartData.setChartConfig(config.getChartConfig());
        }

        Object data = generateChartData(config, params);
        chartData.setData(data);

        if (Boolean.TRUE.equals(config.getCacheEnabled())) {
            long ttl = config.getCacheTtl() != null ? config.getCacheTtl() : 300;
            redisTemplate.opsForValue().set(cacheKey, chartData, ttl, TimeUnit.SECONDS);
            chartData.setCacheTtl(ttl);
        }

        return chartData;
    }

    @Override
    public List<ChartDataDTO> getChartDatas(List<String> chartCodes, Map<String, Object> params) {
        return chartCodes.stream()
                .map(code -> getChartData(code, params))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    @Override
    public DashboardDTO getDashboard(String dashboardCode) {
        String cacheKey = DASHBOARD_CACHE_PREFIX + dashboardCode;

        DashboardDTO cached = (DashboardDTO) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        LambdaQueryWrapper<AnalyticsDashboardConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsDashboardConfig::getDashboardCode, dashboardCode);
        wrapper.eq(AnalyticsDashboardConfig::getStatus, "active");

        AnalyticsDashboardConfig config = dashboardConfigMapper.selectOne(wrapper);
        if (config == null) {
            return null;
        }

        DashboardDTO dashboard = convertToDTO(config);

        redisTemplate.opsForValue().set(cacheKey, dashboard, 300, TimeUnit.SECONDS);
        return dashboard;
    }

    @Override
    public DashboardDTO getDashboardById(Long id) {
        AnalyticsDashboardConfig config = dashboardConfigMapper.selectById(id);
        if (config == null) {
            return null;
        }
        return convertToDTO(config);
    }

    @Override
    public List<DashboardDTO> getDashboards(String dashboardType) {
        LambdaQueryWrapper<AnalyticsDashboardConfig> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(AnalyticsDashboardConfig::getStatus, "active");
        if (dashboardType != null) {
            wrapper.eq(AnalyticsDashboardConfig::getDashboardType, dashboardType);
        }
        wrapper.orderByAsc(AnalyticsDashboardConfig::getSortOrder);

        List<AnalyticsDashboardConfig> configs = dashboardConfigMapper.selectList(wrapper);
        return configs.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public DashboardDTO createDashboard(DashboardDTO dashboardDTO) {
        AnalyticsDashboardConfig config = new AnalyticsDashboardConfig();
        BeanUtils.copyProperties(dashboardDTO, config);

        try {
            if (dashboardDTO.getLayoutConfig() != null) {
                config.setLayoutConfig(objectMapper.writeValueAsString(dashboardDTO.getLayoutConfig()));
            }
            if (dashboardDTO.getChartConfigs() != null) {
                config.setChartConfigs(objectMapper.writeValueAsString(dashboardDTO.getChartConfigs()));
            }
            if (dashboardDTO.getFilterConfig() != null) {
                config.setFilterConfig(objectMapper.writeValueAsString(dashboardDTO.getFilterConfig()));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize dashboard config", e);
        }

        config.setStatus("active");
        config.setCreatedAt(LocalDateTime.now());
        config.setUpdatedAt(LocalDateTime.now());

        dashboardConfigMapper.insert(config);

        return convertToDTO(config);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public DashboardDTO updateDashboard(Long id, DashboardDTO dashboardDTO) {
        AnalyticsDashboardConfig config = dashboardConfigMapper.selectById(id);
        if (config == null) {
            return null;
        }

        config.setDashboardName(dashboardDTO.getDashboardName());
        config.setDescription(dashboardDTO.getDescription());
        config.setRefreshInterval(dashboardDTO.getRefreshInterval());
        config.setAutoRefresh(dashboardDTO.getAutoRefresh());
        config.setIsPublic(dashboardDTO.getIsPublic());
        config.setSortOrder(dashboardDTO.getSortOrder());
        config.setUpdatedAt(LocalDateTime.now());

        try {
            if (dashboardDTO.getLayoutConfig() != null) {
                config.setLayoutConfig(objectMapper.writeValueAsString(dashboardDTO.getLayoutConfig()));
            }
            if (dashboardDTO.getChartConfigs() != null) {
                config.setChartConfigs(objectMapper.writeValueAsString(dashboardDTO.getChartConfigs()));
            }
            if (dashboardDTO.getFilterConfig() != null) {
                config.setFilterConfig(objectMapper.writeValueAsString(dashboardDTO.getFilterConfig()));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to serialize dashboard config", e);
        }

        dashboardConfigMapper.updateById(config);

        String cacheKey = DASHBOARD_CACHE_PREFIX + config.getDashboardCode();
        redisTemplate.delete(cacheKey);

        return convertToDTO(config);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteDashboard(Long id) {
        AnalyticsDashboardConfig config = dashboardConfigMapper.selectById(id);
        if (config != null) {
            String cacheKey = DASHBOARD_CACHE_PREFIX + config.getDashboardCode();
            redisTemplate.delete(cacheKey);
            dashboardConfigMapper.deleteById(id);
        }
    }

    @Override
    public List<ChartDataDTO> getDashboardChartData(String dashboardCode, Map<String, Object> params) {
        DashboardDTO dashboard = getDashboard(dashboardCode);
        if (dashboard == null || dashboard.getChartConfigs() == null) {
            return Collections.emptyList();
        }

        List<String> chartCodes = dashboard.getChartConfigs().stream()
                .map(DashboardDTO.ChartConfig::getChartCode)
                .collect(Collectors.toList());

        return getChartDatas(chartCodes, params);
    }

    @Override
    public void refreshChartCache(String chartCode) {
        clearChartCache(chartCode);
        getChartData(chartCode, Collections.emptyMap());
    }

    @Override
    public void clearChartCache(String chartCode) {
        Set<String> keys = redisTemplate.keys(CHART_CACHE_PREFIX + chartCode + ":*");
        if (keys != null && !keys.isEmpty()) {
            redisTemplate.delete(keys);
        }
    }

    private Object generateChartData(AnalyticsChartConfig config, Map<String, Object> params) {
        String chartType = config.getChartType();
        String dataSource = config.getDataSource();

        switch (chartType) {
            case "line":
                return generateLineChartData(dataSource, params);
            case "bar":
                return generateBarChartData(dataSource, params);
            case "pie":
                return generatePieChartData(dataSource, params);
            case "heatmap":
                return generateHeatmapChartData(dataSource, params);
            case "funnel":
                return generateFunnelChartData(dataSource, params);
            case "gauge":
                return generateGaugeChartData(dataSource, params);
            case "radar":
                return generateRadarChartData(dataSource, params);
            case "scatter":
                return generateScatterChartData(dataSource, params);
            case "map":
                return generateMapChartData(dataSource, params);
            default:
                return generateDefaultChartData(dataSource, params);
        }
    }

    private Object generateLineChartData(String dataSource, Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        List<String> xAxis = new ArrayList<>();
        List<Number> series = new ArrayList<>();

        for (int i = 0; i < 30; i++) {
            xAxis.add("Day " + (i + 1));
            series.add(Math.random() * 1000 + 100);
        }

        result.put("xAxis", xAxis);
        result.put("series", series);
        return result;
    }

    private Object generateBarChartData(String dataSource, Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        List<String> categories = Arrays.asList("店铺A", "店铺B", "店铺C", "店铺D", "店铺E");
        List<Number> values = Arrays.asList(
                Math.random() * 10000 + 1000,
                Math.random() * 10000 + 1000,
                Math.random() * 10000 + 1000,
                Math.random() * 10000 + 1000,
                Math.random() * 10000 + 1000
        );

        result.put("categories", categories);
        result.put("values", values);
        return result;
    }

    private Object generatePieChartData(String dataSource, Map<String, Object> params) {
        List<Map<String, Object>> data = new ArrayList<>();
        String[] names = {"美容服务", "医疗服务", "寄养服务", "商品销售", "其他"};
        double total = 0;

        for (String name : names) {
            double value = Math.random() * 1000 + 100;
            total += value;
        }

        for (String name : names) {
            double value = Math.random() * 1000 + 100;
            Map<String, Object> item = new HashMap<>();
            item.put("name", name);
            item.put("value", Math.round(value));
            data.add(item);
        }

        return data;
    }

    private Object generateHeatmapChartData(String dataSource, Map<String, Object> params) {
        List<List<Number>> data = new ArrayList<>();
        for (int i = 0; i < 24; i++) {
            for (int j = 0; j < 7; j++) {
                data.add(Arrays.asList(i, j, (int) (Math.random() * 100)));
            }
        }
        return data;
    }

    private Object generateFunnelChartData(String dataSource, Map<String, Object> params) {
        List<Map<String, Object>> data = new ArrayList<>();
        String[] steps = {"访问", "浏览", "加购", "下单", "支付"};
        int[] values = {10000, 8000, 5000, 3000, 2000};

        for (int i = 0; i < steps.length; i++) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", steps[i]);
            item.put("value", values[i]);
            data.add(item);
        }

        return data;
    }

    private Object generateGaugeChartData(String dataSource, Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        result.put("value", Math.random() * 100);
        result.put("name", "完成率");
        return result;
    }

    private Object generateRadarChartData(String dataSource, Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> indicators = Arrays.asList(
                createIndicator("服务态度", 100),
                createIndicator("专业水平", 100),
                createIndicator("响应速度", 100),
                createIndicator("价格合理", 100),
                createIndicator("环境整洁", 100)
        );
        List<Number> values = Arrays.asList(
                Math.random() * 20 + 80,
                Math.random() * 20 + 80,
                Math.random() * 20 + 80,
                Math.random() * 20 + 80,
                Math.random() * 20 + 80
        );

        result.put("indicators", indicators);
        result.put("values", values);
        return result;
    }

    private Map<String, Object> createIndicator(String name, int max) {
        Map<String, Object> indicator = new HashMap<>();
        indicator.put("name", name);
        indicator.put("max", max);
        return indicator;
    }

    private Object generateScatterChartData(String dataSource, Map<String, Object> params) {
        List<List<Number>> data = new ArrayList<>();
        for (int i = 0; i < 50; i++) {
            data.add(Arrays.asList(
                    Math.random() * 1000,
                    Math.random() * 100,
                    Math.random() * 20 + 5
            ));
        }
        return data;
    }

    private Object generateMapChartData(String dataSource, Map<String, Object> params) {
        List<Map<String, Object>> data = new ArrayList<>();
        String[] regions = {"北京", "上海", "广州", "深圳", "杭州", "成都", "武汉", "西安"};
        for (String region : regions) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", region);
            item.put("value", (int) (Math.random() * 1000 + 100));
            data.add(item);
        }
        return data;
    }

    private Object generateDefaultChartData(String dataSource, Map<String, Object> params) {
        Map<String, Object> result = new HashMap<>();
        result.put("data", Collections.emptyList());
        return result;
    }

    private DashboardDTO convertToDTO(AnalyticsDashboardConfig config) {
        DashboardDTO dto = new DashboardDTO();
        BeanUtils.copyProperties(config, dto);

        try {
            if (config.getLayoutConfig() != null) {
                dto.setLayoutConfig(objectMapper.readValue(config.getLayoutConfig(), Object.class));
            }
            if (config.getChartConfigs() != null) {
                dto.setChartConfigs(objectMapper.readValue(config.getChartConfigs(),
                        objectMapper.getTypeFactory().constructCollectionType(List.class, DashboardDTO.ChartConfig.class)));
            }
            if (config.getFilterConfig() != null) {
                dto.setFilterConfig(objectMapper.readValue(config.getFilterConfig(), Object.class));
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to deserialize dashboard config", e);
        }

        return dto;
    }
}
