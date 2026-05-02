package com.petshop.service.bi.impl;

import com.petshop.dto.bi.RealtimeMetricsDTO;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.User;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.bi.BiDataWarehouseMapper;
import com.petshop.service.bi.BiRealtimeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiRealtimeServiceImpl implements BiRealtimeService {

    private final BiDataWarehouseMapper biDataWarehouseMapper;
    private final ProductOrderMapper productOrderMapper;
    private final UserMapper userMapper;

    private final Map<String, Object> metricsCache = new ConcurrentHashMap<>();
    private final Map<String, Long> cacheTimestamp = new ConcurrentHashMap<>();
    private static final long CACHE_TTL_MS = 5000;

    private boolean isCacheValid(String key) {
        Long timestamp = cacheTimestamp.get(key);
        if (timestamp == null) {
            return false;
        }
        return System.currentTimeMillis() - timestamp < CACHE_TTL_MS;
    }

    private void updateCache(String key, Object value) {
        metricsCache.put(key, value);
        cacheTimestamp.put(key, System.currentTimeMillis());
    }

    @Override
    public Map<String, Object> getRealtimeMetrics(String metricType) {
        String cacheKey = "metrics:" + metricType;
        
        if (isCacheValid(cacheKey)) {
            return (Map<String, Object>) metricsCache.get(cacheKey);
        }

        Map<String, Object> metrics = new HashMap<>();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();

        switch (metricType) {
            case "gmv":
                metrics = calculateRealtimeGMV(startOfDay, now);
                break;
            case "orders":
                metrics = calculateRealtimeOrders(startOfDay, now);
                break;
            case "merchants":
                metrics = calculateActiveMerchants(startOfDay, now);
                break;
            case "retention":
                metrics = calculateUserRetention();
                break;
            default:
                metrics.put("error", "Unsupported metric type: " + metricType);
        }

        updateCache(cacheKey, metrics);
        return metrics;
    }

    @Override
    public BigDecimal getRealtimeGMV() {
        String cacheKey = "gmv";
        
        if (isCacheValid(cacheKey)) {
            return (BigDecimal) metricsCache.get(cacheKey);
        }

        BigDecimal gmv = calculateGMV();
        updateCache(cacheKey, gmv);
        return gmv;
    }

    @Override
    public Map<String, Object> getRealtimeOrders() {
        String cacheKey = "orders";
        
        if (isCacheValid(cacheKey)) {
            return (Map<String, Object>) metricsCache.get(cacheKey);
        }

        Map<String, Object> orders = calculateRealtimeOrdersData();
        updateCache(cacheKey, orders);
        return orders;
    }

    @Override
    public Map<String, Object> getActiveMerchants() {
        String cacheKey = "merchants";
        
        if (isCacheValid(cacheKey)) {
            return (Map<String, Object>) metricsCache.get(cacheKey);
        }

        Map<String, Object> merchants = calculateActiveMerchantsData();
        updateCache(cacheKey, merchants);
        return merchants;
    }

    @Override
    public Map<String, Object> getUserRetention() {
        String cacheKey = "retention";
        
        if (isCacheValid(cacheKey)) {
            return (Map<String, Object>) metricsCache.get(cacheKey);
        }

        Map<String, Object> retention = calculateUserRetentionData();
        updateCache(cacheKey, retention);
        return retention;
    }

    @Override
    public RealtimeMetricsDTO getAllMetrics() {
        String cacheKey = "allMetrics";
        
        if (isCacheValid(cacheKey)) {
            return (RealtimeMetricsDTO) metricsCache.get(cacheKey);
        }

        RealtimeMetricsDTO metrics = new RealtimeMetricsDTO();
        metrics.setGmv(getRealtimeGMV());
        
        Map<String, Object> ordersData = getRealtimeOrders();
        metrics.setOrderCount((Integer) ordersData.getOrDefault("totalOrders", 0));
        
        Map<String, Object> merchantsData = getActiveMerchants();
        metrics.setActiveMerchants((Integer) merchantsData.getOrDefault("activeMerchantCount", 0));
        
        Map<String, Object> retentionData = getUserRetention();
        metrics.setUserRetention((BigDecimal) retentionData.getOrDefault("nextDayRetentionRate", BigDecimal.ZERO));
        
        metrics.setTimestamp(System.currentTimeMillis());
        
        updateCache(cacheKey, metrics);
        return metrics;
    }

    @Override
    public Map<String, Object> getRealtimeGmv(String startDate, String endDate) {
        LocalDateTime start = LocalDateTime.parse(startDate, java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        LocalDateTime end = LocalDateTime.parse(endDate, java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        return calculateRealtimeGMV(start, end);
    }

    @Override
    public List<Map<String, Object>> getRealtimeOrders(String startDate, String endDate) {
        LocalDateTime start = LocalDateTime.parse(startDate, java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        LocalDateTime end = LocalDateTime.parse(endDate, java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        Map<String, Object> ordersData = calculateRealtimeOrders(start, end);
        List<Map<String, Object>> result = new ArrayList<>();
        result.add(ordersData);
        return result;
    }

    @Override
    public Map<String, Object> getActiveMerchants(String date) {
        LocalDate queryDate = LocalDate.parse(date, java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd"));
        LocalDateTime start = queryDate.atStartOfDay();
        LocalDateTime end = queryDate.atTime(LocalTime.MAX);
        return calculateActiveMerchants(start, end);
    }

    @Override
    public Map<String, Object> getUserRetention(String startDate, String endDate) {
        return calculateUserRetention();
    }

    @Override
    public void refreshCache() {
        log.info("手动刷新缓存...");
        metricsCache.clear();
        cacheTimestamp.clear();
        refreshRealtimeData();
        log.info("缓存刷新完成");
    }

    @Scheduled(fixedRate = 5000)
    public void refreshRealtimeData() {
        log.debug("开始刷新实时数据...");
        try {
            refreshGMV();
            refreshOrders();
            refreshMerchants();
            log.debug("实时数据刷新完成");
        } catch (Exception e) {
            log.error("刷新实时数据失败", e);
        }
    }

    private void refreshGMV() {
        BigDecimal gmv = calculateGMV();
        updateCache("gmv", gmv);
        log.debug("刷新 GMV 数据：{}", gmv);
    }

    private void refreshOrders() {
        Map<String, Object> orders = calculateRealtimeOrdersData();
        updateCache("orders", orders);
        log.debug("刷新订单数据");
    }

    private void refreshMerchants() {
        Map<String, Object> merchants = calculateActiveMerchantsData();
        updateCache("merchants", merchants);
        log.debug("刷新商户数据");
    }

    private BigDecimal calculateGMV() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, startOfDay)
                .le(ProductOrder::getCreatedAt, endOfDay)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
        );

        return orders.stream()
            .map(ProductOrder::getTotalPrice)
            .filter(Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private Map<String, Object> calculateRealtimeGMV(LocalDateTime start, LocalDateTime end) {
        Map<String, Object> result = new HashMap<>();
        
        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, start)
                .le(ProductOrder::getCreatedAt, end)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
        );

        BigDecimal totalGMV = orders.stream()
            .map(ProductOrder::getTotalPrice)
            .filter(Objects::nonNull)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        result.put("totalGMV", totalGMV);
        result.put("orderCount", orders.size());
        result.put("avgOrderValue", orders.isEmpty() ? BigDecimal.ZERO : 
            totalGMV.divide(BigDecimal.valueOf(orders.size()), 2, BigDecimal.ROUND_HALF_UP));
        result.put("timestamp", LocalDateTime.now());

        return result;
    }

    private Map<String, Object> calculateRealtimeOrders(LocalDateTime start, LocalDateTime end) {
        Map<String, Object> result = new HashMap<>();

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, start)
                .le(ProductOrder::getCreatedAt, end)
        );

        long pendingCount = orders.stream().filter(o -> "pending".equals(o.getStatus())).count();
        long paidCount = orders.stream().filter(o -> "paid".equals(o.getStatus())).count();
        long shippedCount = orders.stream().filter(o -> "shipped".equals(o.getStatus())).count();
        long completedCount = orders.stream().filter(o -> "completed".equals(o.getStatus())).count();
        long cancelledCount = orders.stream().filter(o -> "cancelled".equals(o.getStatus())).count();

        result.put("totalOrders", orders.size());
        result.put("pendingOrders", pendingCount);
        result.put("paidOrders", paidCount);
        result.put("shippedOrders", shippedCount);
        result.put("completedOrders", completedCount);
        result.put("cancelledOrders", cancelledCount);
        result.put("timestamp", LocalDateTime.now());

        return result;
    }

    private Map<String, Object> calculateActiveMerchants(LocalDateTime start, LocalDateTime end) {
        Map<String, Object> result = new HashMap<>();

        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, start)
                .le(ProductOrder::getCreatedAt, end)
                .in(ProductOrder::getStatus, Arrays.asList("paid", "shipped", "completed"))
        );

        Set<Integer> activeMerchantIds = orders.stream()
            .map(ProductOrder::getMerchantId)
            .filter(Objects::nonNull)
            .collect(java.util.stream.Collectors.toSet());

        result.put("activeMerchantCount", activeMerchantIds.size());
        result.put("activeMerchantIds", activeMerchantIds);
        result.put("timestamp", LocalDateTime.now());

        return result;
    }

    private Map<String, Object> calculateUserRetention() {
        Map<String, Object> result = new HashMap<>();
        LocalDate today = LocalDate.now();

        long todayNewUsers = countNewUsers(today);
        long yesterdayNewUsers = countNewUsers(today.minusDays(1));
        long last7DaysNewUsers = countNewUsers(today.minusDays(7));
        long last30DaysNewUsers = countNewUsers(today.minusDays(30));

        long nextDayRetention = calculateRetention(today.minusDays(1), today);
        long day7Retention = calculateRetention(today.minusDays(7), today);
        long day30Retention = calculateRetention(today.minusDays(30), today);

        result.put("todayNewUsers", todayNewUsers);
        result.put("yesterdayNewUsers", yesterdayNewUsers);
        result.put("last7DaysNewUsers", last7DaysNewUsers);
        result.put("last30DaysNewUsers", last30DaysNewUsers);
        result.put("nextDayRetentionRate", calculateRetentionRate(nextDayRetention, yesterdayNewUsers));
        result.put("day7RetentionRate", calculateRetentionRate(day7Retention, last7DaysNewUsers));
        result.put("day30RetentionRate", calculateRetentionRate(day30Retention, last30DaysNewUsers));
        result.put("timestamp", LocalDateTime.now());

        return result;
    }

    private Map<String, Object> calculateRealtimeOrdersData() {
        return calculateRealtimeOrders(LocalDateTime.now().toLocalDate().atStartOfDay(), LocalDateTime.now());
    }

    private Map<String, Object> calculateActiveMerchantsData() {
        return calculateActiveMerchants(LocalDateTime.now().toLocalDate().atStartOfDay(), LocalDateTime.now());
    }

    private Map<String, Object> calculateUserRetentionData() {
        return calculateUserRetention();
    }

    private long countNewUsers(LocalDate date) {
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.atTime(LocalTime.MAX);

        return userMapper.selectCount(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<User>()
                .ge(User::getCreatedAt, startOfDay)
                .le(User::getCreatedAt, endOfDay)
        );
    }

    private long calculateRetention(LocalDate startDate, LocalDate endDate) {
        LocalDateTime startOfDay = startDate.atStartOfDay();
        LocalDateTime endOfDay = endDate.atTime(LocalTime.MAX);

        List<User> users = userMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<User>()
                .ge(User::getCreatedAt, startOfDay)
                .le(User::getCreatedAt, endOfDay)
        );

        return users.stream().filter(u -> "active".equals(u.getStatus())).count();
    }

    private BigDecimal calculateRetentionRate(long retainedUsers, long totalUsers) {
        if (totalUsers == 0) {
            return BigDecimal.ZERO;
        }
        return BigDecimal.valueOf(retainedUsers)
            .multiply(BigDecimal.valueOf(100))
            .divide(BigDecimal.valueOf(totalUsers), 2, BigDecimal.ROUND_HALF_UP);
    }
}
