package com.petshop.service.bi.impl;

import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;
import com.petshop.entity.ProductOrder;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.bi.BiDataWarehouseMapper;
import com.petshop.service.bi.BiRegionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiRegionServiceImpl implements BiRegionService {

    private final BiDataWarehouseMapper biDataWarehouseMapper;
    private final ProductOrderMapper productOrderMapper;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final String CACHE_KEY_REGION_STATS = "bi:region:stats:";
    private static final String CACHE_KEY_REGION_ANOMALIES = "bi:region:anomalies";
    private static final long CACHE_TTL_MINUTES = 10;

    @Override
    public List<RegionStatsDTO> getRegionStats(String startDate, String endDate, String regionLevel) {
        String cacheKey = CACHE_KEY_REGION_STATS + startDate + ":" + endDate + ":" + regionLevel;
        @SuppressWarnings("unchecked")
        List<RegionStatsDTO> cached = (List<RegionStatsDTO>) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        List<RegionStatsDTO> stats = calculateRegionStats(startDate, endDate, regionLevel);
        redisTemplate.opsForValue().set(cacheKey, stats, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
        return stats;
    }

    @Override
    public List<RegionAnomalyDTO> getRegionAnomalies(String startDate, String endDate, String regionCode, Boolean isHandled) {
        String cacheKey = CACHE_KEY_REGION_ANOMALIES + ":" + startDate + ":" + endDate + ":" + regionCode + ":" + isHandled;
        @SuppressWarnings("unchecked")
        List<RegionAnomalyDTO> cached = (List<RegionAnomalyDTO>) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        List<RegionAnomalyDTO> anomalies = queryRegionAnomalies(startDate, endDate, regionCode, isHandled);
        redisTemplate.opsForValue().set(cacheKey, anomalies, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
        return anomalies;
    }

    @Override
    public Map<String, Object> getRegionDrillDown(RegionDrillDownDTO drillDownDTO) {
        Map<String, Object> result = new HashMap<>();

        Map<String, Object> drillDownData = new HashMap<>();
        drillDownData.put("regionCode", drillDownDTO.getRegionCode());
        drillDownData.put("metricType", drillDownDTO.getMetricType());

        LocalDateTime startDateTime = LocalDate.parse(drillDownDTO.getStartDate(), DATE_FORMATTER).atStartOfDay();
        LocalDateTime endDateTime = LocalDate.parse(drillDownDTO.getEndDate(), DATE_FORMATTER).atTime(LocalTime.MAX);

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, startDateTime)
                .le(ProductOrder::getCreatedAt, endDateTime)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
        );

        BigDecimal totalSales = orders.stream()
            .map(ProductOrder::getTotalPrice)
            .filter(Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        drillDownData.put("totalSales", totalSales);
        drillDownData.put("orderCount", orders.size());
        drillDownData.put("avgOrderValue", orders.isEmpty() ? BigDecimal.ZERO :
            totalSales.divide(BigDecimal.valueOf(orders.size()), 2, RoundingMode.HALF_UP));

        result.put("drillDownData", drillDownData);
        result.put("timestamp", LocalDateTime.now());

        return result;
    }

    @Override
    public List<RegionHeatmapDTO> getHeatmapData(String date, String metricType, String regionLevel) {
        List<RegionHeatmapDTO> result = new ArrayList<>();

        LocalDate queryDate = LocalDate.parse(date, DATE_FORMATTER);
        LocalDateTime startDateTime = queryDate.atStartOfDay();
        LocalDateTime endDateTime = queryDate.atTime(LocalTime.MAX);

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, startDateTime)
                .le(ProductOrder::getCreatedAt, endDateTime)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
        );

        RegionHeatmapDTO heatmapDTO = new RegionHeatmapDTO();
        heatmapDTO.setRegionCode("DEFAULT");
        heatmapDTO.setRegionName("默认地区");
        heatmapDTO.setLongitude(BigDecimal.valueOf(116.4074));
        heatmapDTO.setLatitude(BigDecimal.valueOf(39.9042));
        heatmapDTO.setOrderCount(orders.size());

        BigDecimal totalGmv = orders.stream()
            .map(ProductOrder::getTotalPrice)
            .filter(Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        heatmapDTO.setGmv(totalGmv);

        if ("gmv".equals(metricType)) {
            heatmapDTO.setHeatValue(totalGmv);
        } else if ("order".equals(metricType)) {
            heatmapDTO.setHeatValue(BigDecimal.valueOf(orders.size()));
        } else {
            heatmapDTO.setHeatValue(BigDecimal.valueOf(orders.size()));
        }

        heatmapDTO.setHeatLevel(calculateHeatLevel(heatmapDTO.getHeatValue()));
        result.add(heatmapDTO);

        return result;
    }

    @Override
    public void detectRegionAnomalies(String date) {
        log.info("开始检测区域异常，日期: {}", date);
        try {
            LocalDate queryDate = LocalDate.parse(date, DATE_FORMATTER);
            LocalDateTime startDateTime = queryDate.atStartOfDay();
            LocalDateTime endDateTime = queryDate.atTime(LocalTime.MAX);

            List<ProductOrder> orders = productOrderMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                    .ge(ProductOrder::getCreatedAt, startDateTime)
                    .le(ProductOrder::getCreatedAt, endDateTime)
                    .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
            );

            log.info("检测完成，订单数: {}", orders.size());
        } catch (Exception e) {
            log.error("检测区域异常失败", e);
        }
    }

    @Override
    public void refreshRegionCache() {
        log.debug("开始刷新地域缓存...");
        try {
            refreshRegionStats();
            log.debug("地域缓存刷新完成");
        } catch (Exception e) {
            log.error("刷新地域缓存失败", e);
        }
    }

    @Scheduled(fixedRate = 600000)
    public void refreshRegionData() {
        log.debug("开始刷新地域数据...");
        try {
            refreshRegionStats();
            log.debug("地域数据刷新完成");
        } catch (Exception e) {
            log.error("刷新地域数据失败", e);
        }
    }

    private void refreshRegionStats() {
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(7);
        List<String> regionLevels = Arrays.asList("province", "city", "district");

        for (String level : regionLevels) {
            String cacheKey = CACHE_KEY_REGION_STATS + startDate.toString() + ":" + today.toString() + ":" + level;
            List<RegionStatsDTO> stats = calculateRegionStats(startDate.toString(), today.toString(), level);
            redisTemplate.opsForValue().set(cacheKey, stats, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
        }
        log.debug("刷新地域统计数据完成");
    }

    private List<RegionStatsDTO> calculateRegionStats(String startDate, String endDate, String regionLevel) {
        List<RegionStatsDTO> result = new ArrayList<>();

        LocalDateTime startDateTime = LocalDate.parse(startDate, DATE_FORMATTER).atStartOfDay();
        LocalDateTime endDateTime = LocalDate.parse(endDate, DATE_FORMATTER).atTime(LocalTime.MAX);

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, startDateTime)
                .le(ProductOrder::getCreatedAt, endDateTime)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
        );

        RegionStatsDTO statsDTO = new RegionStatsDTO();
        statsDTO.setRegionCode("DEFAULT");
        statsDTO.setRegionName("默认地区");
        statsDTO.setOrderCount(orders.size());

        BigDecimal totalGmv = orders.stream()
            .map(ProductOrder::getTotalPrice)
            .filter(Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        statsDTO.setGmv(totalGmv);

        if (!orders.isEmpty()) {
            statsDTO.setAverageOrderValue(totalGmv.divide(BigDecimal.valueOf(orders.size()), 2, RoundingMode.HALF_UP));
        } else {
            statsDTO.setAverageOrderValue(BigDecimal.ZERO);
        }

        result.add(statsDTO);
        return result;
    }

    private List<RegionAnomalyDTO> queryRegionAnomalies(String startDate, String endDate, String regionCode, Boolean isHandled) {
        List<RegionAnomalyDTO> anomalies = new ArrayList<>();

        try {
            LocalDate start = LocalDate.parse(startDate, DATE_FORMATTER);
            LocalDate end = LocalDate.parse(endDate, DATE_FORMATTER);

            LocalDateTime currentPeriodStart = start.atStartOfDay();
            LocalDateTime currentPeriodEnd = end.atTime(LocalTime.MAX);
            LocalDate previousPeriodStart = start.minusDays(ChronoUnit.DAYS.between(start, end) + 1);
            LocalDate previousPeriodEnd = start.minusDays(1);
            LocalDateTime previousPeriodStartDateTime = previousPeriodStart.atStartOfDay();
            LocalDateTime previousPeriodEndDateTime = previousPeriodEnd.atTime(LocalTime.MAX);

            List<ProductOrder> currentOrders = productOrderMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                    .ge(ProductOrder::getCreatedAt, currentPeriodStart)
                    .le(ProductOrder::getCreatedAt, currentPeriodEnd)
                    .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
            );

            List<ProductOrder> previousOrders = productOrderMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                    .ge(ProductOrder::getCreatedAt, previousPeriodStartDateTime)
                    .le(ProductOrder::getCreatedAt, previousPeriodEndDateTime)
                    .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
            );

            BigDecimal currentSales = currentOrders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal previousSales = previousOrders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

            if (previousSales.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal growthRate = currentSales.subtract(previousSales)
                    .divide(previousSales, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));

                if (growthRate.compareTo(BigDecimal.valueOf(300)) > 0) {
                    RegionAnomalyDTO anomaly = new RegionAnomalyDTO();
                    anomaly.setRegionCode("DEFAULT");
                    anomaly.setRegionName("默认地区");
                    anomaly.setAnomalyType("SALES_SURGE");
                    anomaly.setMetricName("sales");
                    anomaly.setAnomalyValue(currentSales);
                    anomaly.setNormalRange("0-" + previousSales.multiply(BigDecimal.valueOf(2)));
                    anomaly.setDeviationRate(growthRate);
                    anomaly.setAnomalyLevel("HIGH");
                    anomaly.setDescription("销售额异常增长: " + growthRate + "%");
                    anomaly.setDetectTime(LocalDateTime.now());
                    anomaly.setIsHandled(false);
                    anomalies.add(anomaly);
                }
            }
        } catch (Exception e) {
            log.error("查询地域异常失败", e);
        }

        return anomalies;
    }

    private Integer calculateHeatLevel(BigDecimal heatValue) {
        if (heatValue.compareTo(BigDecimal.valueOf(10000)) > 0) {
            return 5;
        } else if (heatValue.compareTo(BigDecimal.valueOf(5000)) > 0) {
            return 4;
        } else if (heatValue.compareTo(BigDecimal.valueOf(1000)) > 0) {
            return 3;
        } else if (heatValue.compareTo(BigDecimal.valueOf(100)) > 0) {
            return 2;
        } else {
            return 1;
        }
    }
}
