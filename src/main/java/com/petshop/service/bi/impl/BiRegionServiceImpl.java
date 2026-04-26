package com.petshop.service.bi.impl;

import cn.hutool.core.date.DateUtil;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.bi.BiDataWarehouse;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.bi.BiDataWarehouseMapper;
import com.petshop.service.bi.BiRegionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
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
    public List<Map<String, Object>> getRegionStats(String regionLevel, String metricType) {
        String cacheKey = CACHE_KEY_REGION_STATS + regionLevel + ":" + metricType;
        List<Map<String, Object>> cached = (List<Map<String, Object>>) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        List<Map<String, Object>> stats = calculateRegionStats(regionLevel, metricType);
        redisTemplate.opsForValue().set(cacheKey, stats, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
        return stats;
    }

    @Override
    public List<Map<String, Object>> getRegionAnomalies(String startDate, String endDate) {
        String cacheKey = CACHE_KEY_REGION_ANOMALIES + ":" + startDate + ":" + endDate;
        List<Map<String, Object>> cached = (List<Map<String, Object>>) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        List<Map<String, Object>> anomalies = detectRegionAnomalies(startDate, endDate);
        redisTemplate.opsForValue().set(cacheKey, anomalies, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
        return anomalies;
    }

    @Override
    public Map<String, Object> detectAnomalies() {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> anomalies = new ArrayList<>();

        LocalDate today = LocalDate.now();
        LocalDate lastWeek = today.minusWeeks(1);

        List<Map<String, Object>> regionStats = getRegionStats("province", "sales");

        for (Map<String, Object> region : regionStats) {
            String regionCode = (String) region.get("regionCode");
            BigDecimal currentSales = (BigDecimal) region.get("currentSales");
            BigDecimal previousSales = (BigDecimal) region.get("previousSales");

            if (previousSales != null && previousSales.compareTo(BigDecimal.ZERO) > 0) {
                BigDecimal growthRate = currentSales.subtract(previousSales)
                    .divide(previousSales, 4, BigDecimal.ROUND_HALF_UP)
                    .multiply(BigDecimal.valueOf(100));

                if (growthRate.compareTo(BigDecimal.valueOf(300)) > 0) {
                    Map<String, Object> anomaly = new HashMap<>();
                    anomaly.put("regionCode", regionCode);
                    anomaly.put("regionName", region.get("regionName"));
                    anomaly.put("currentSales", currentSales);
                    anomaly.put("previousSales", previousSales);
                    anomaly.put("growthRate", growthRate);
                    anomaly.put("anomalyType", "SALES_SURGE");
                    anomaly.put("detectedAt", LocalDateTime.now());
                    anomalies.add(anomaly);
                }
            }
        }

        result.put("anomalies", anomalies);
        result.put("totalCount", anomalies.size());
        result.put("detectedAt", LocalDateTime.now());

        return result;
    }

    @Override
    public Map<String, Object> drillDown(String regionCode, String metricType) {
        Map<String, Object> result = new HashMap<>();

        Map<String, Object> drillDownData = new HashMap<>();
        drillDownData.put("regionCode", regionCode);
        drillDownData.put("metricType", metricType);

        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime now = LocalDateTime.now();

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, startOfMonth)
                .le(ProductOrder::getCreatedAt, now)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
        );

        BigDecimal totalSales = orders.stream()
            .map(ProductOrder::getTotalPrice)
            .filter(Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        drillDownData.put("totalSales", totalSales);
        drillDownData.put("orderCount", orders.size());
        drillDownData.put("avgOrderValue", orders.isEmpty() ? BigDecimal.ZERO :
            totalSales.divide(BigDecimal.valueOf(orders.size()), 2, BigDecimal.ROUND_HALF_UP));

        result.put("drillDownData", drillDownData);
        result.put("timestamp", LocalDateTime.now());

        return result;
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
        List<String> regionLevels = Arrays.asList("province", "city", "district");
        List<String> metricTypes = Arrays.asList("sales", "orders", "users");

        for (String level : regionLevels) {
            for (String metric : metricTypes) {
                String cacheKey = CACHE_KEY_REGION_STATS + level + ":" + metric;
                List<Map<String, Object>> stats = calculateRegionStats(level, metric);
                redisTemplate.opsForValue().set(cacheKey, stats, CACHE_TTL_MINUTES, TimeUnit.MINUTES);
            }
        }
        log.debug("刷新地域统计数据完成");
    }

    private List<Map<String, Object>> calculateRegionStats(String regionLevel, String metricType) {
        List<Map<String, Object>> result = new ArrayList<>();

        Map<String, Map<String, Object>> regionMap = new HashMap<>();

        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime now = LocalDateTime.now();

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, startOfMonth)
                .le(ProductOrder::getCreatedAt, now)
        );

        for (ProductOrder order : orders) {
            String regionCode = "DEFAULT";
            String regionName = "默认地区";

            regionMap.computeIfAbsent(regionCode, k -> {
                Map<String, Object> regionData = new HashMap<>();
                regionData.put("regionCode", regionCode);
                regionData.put("regionName", regionName);
                regionData.put("sales", BigDecimal.ZERO);
                regionData.put("orderCount", 0L);
                return regionData;
            });

            Map<String, Object> regionData = regionMap.get(regionCode);
            if ("sales".equals(metricType) || "all".equals(metricType)) {
                BigDecimal currentSales = (BigDecimal) regionData.get("sales");
                regionData.put("sales", currentSales.add(order.getTotalPrice()));
            }
            if ("orders".equals(metricType) || "all".equals(metricType)) {
                Long currentCount = (Long) regionData.get("orderCount");
                regionData.put("orderCount", currentCount + 1);
            }
        }

        result.addAll(regionMap.values());

        result.sort((a, b) -> {
            BigDecimal salesA = (BigDecimal) a.get("sales");
            BigDecimal salesB = (BigDecimal) b.get("sales");
            return salesB.compareTo(salesA);
        });

        return result;
    }

    private List<Map<String, Object>> detectRegionAnomalies(String startDate, String endDate) {
        List<Map<String, Object>> anomalies = new ArrayList<>();

        try {
            LocalDate start = LocalDate.parse(startDate, DATE_FORMATTER);
            LocalDate end = LocalDate.parse(endDate, DATE_FORMATTER);

            LocalDateTime currentPeriodStart = start.atStartOfDay();
            LocalDateTime currentPeriodEnd = end.atTime(LocalTime.MAX);
            LocalDate previousPeriodStart = start.minusDays(DateUtil.between(start, end) + 1);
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

            Map<String, BigDecimal> currentRegionSales = currentOrders.stream()
                .collect(Collectors.groupingBy(
                    o -> "DEFAULT",
                    Collectors.mapping(ProductOrder::getTotalPrice,
                        Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
                ));

            Map<String, BigDecimal> previousRegionSales = previousOrders.stream()
                .collect(Collectors.groupingBy(
                    o -> "DEFAULT",
                    Collectors.mapping(ProductOrder::getTotalPrice,
                        Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
                ));

            for (Map.Entry<String, BigDecimal> entry : currentRegionSales.entrySet()) {
                String regionCode = entry.getKey();
                BigDecimal currentSales = entry.getValue();
                BigDecimal previousSales = previousRegionSales.getOrDefault(regionCode, BigDecimal.ZERO);

                if (previousSales.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal growthRate = currentSales.subtract(previousSales)
                        .divide(previousSales, 4, BigDecimal.ROUND_HALF_UP)
                        .multiply(BigDecimal.valueOf(100));

                    if (growthRate.compareTo(BigDecimal.valueOf(300)) > 0) {
                        Map<String, Object> anomaly = new HashMap<>();
                        anomaly.put("regionCode", regionCode);
                        anomaly.put("regionName", "默认地区");
                        anomaly.put("currentSales", currentSales);
                        anomaly.put("previousSales", previousSales);
                        anomaly.put("growthRate", growthRate);
                        anomaly.put("anomalyType", "SALES_SURGE");
                        anomaly.put("startDate", startDate);
                        anomaly.put("endDate", endDate);
                        anomaly.put("detectedAt", LocalDateTime.now());
                        anomalies.add(anomaly);
                    }
                }
            }
        } catch (Exception e) {
            log.error("检测地域异常失败", e);
        }

        return anomalies;
    }
}
