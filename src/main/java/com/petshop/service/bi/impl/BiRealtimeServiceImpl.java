package com.petshop.service.bi.impl;

import cn.hutool.core.date.DateUtil;
import com.petshop.dto.bi.RealtimeMetricsDTO;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.User;
import com.petshop.entity.bi.BiDataWarehouse;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.bi.BiDataWarehouseMapper;
import com.petshop.service.bi.BiRealtimeService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class BiRealtimeServiceImpl implements BiRealtimeService {

    private final BiDataWarehouseMapper biDataWarehouseMapper;
    private final ProductOrderMapper productOrderMapper;
    private final UserMapper userMapper;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String CACHE_KEY_GMV = "bi:realtime:gmv";
    private static final String CACHE_KEY_ORDERS = "bi:realtime:orders";
    private static final String CACHE_KEY_MERCHANTS = "bi:realtime:merchants";
    private static final String CACHE_KEY_RETENTION = "bi:realtime:retention";
    private static final long CACHE_TTL_SECONDS = 5;

    @Override
    public RealtimeMetricsDTO getAllMetrics() {
        RealtimeMetricsDTO metrics = new RealtimeMetricsDTO();
        metrics.setGmv(getRealtimeGmv(null, null));
        
        Map<String, Object> orderStats = getRealtimeOrderStats(null, null);
        if (orderStats != null) {
            metrics.setOrderCount((Integer) orderStats.getOrDefault("totalOrders", 0));
            metrics.setNewOrderCount((Integer) orderStats.getOrDefault("newOrders", 0));
        }
        
        Map<String, Object> merchantsData = getActiveMerchants(null);
        if (merchantsData != null) {
            metrics.setActiveMerchants((Integer) merchantsData.getOrDefault("activeMerchantCount", 0));
        }
        
        Map<String, Object> retentionData = getUserRetention(null, null);
        if (retentionData != null) {
            metrics.setUserRetention((BigDecimal) retentionData.getOrDefault("nextDayRetentionRate", BigDecimal.ZERO));
            metrics.setNewUserCount((Integer) retentionData.getOrDefault("todayNewUsers", 0));
        }
        
        metrics.setTimestamp(System.currentTimeMillis());
        return metrics;
    }

    @Override
    public BigDecimal getRealtimeGmv(String startDate, String endDate) {
        BigDecimal cached = (BigDecimal) redisTemplate.opsForValue().get(CACHE_KEY_GMV);
        if (cached != null) {
            return cached;
        }

        BigDecimal gmv = calculateGMV();
        redisTemplate.opsForValue().set(CACHE_KEY_GMV, gmv, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
        return gmv;
    }

    @Override
    public List<Map<String, Object>> getRealtimeOrders(String startDate, String endDate) {
        LocalDateTime start = startDate != null ? LocalDateTime.parse(startDate.replace(" ", "T")) : LocalDate.now().atStartOfDay();
        LocalDateTime end = endDate != null ? LocalDateTime.parse(endDate.replace(" ", "T")) : LocalDateTime.now();
        
        List<ProductOrder> orders = productOrderMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                .ge(ProductOrder::getCreatedAt, start)
                .le(ProductOrder::getCreatedAt, end)
        );
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (ProductOrder order : orders) {
            Map<String, Object> orderMap = new HashMap<>();
            orderMap.put("orderId", order.getId());
            orderMap.put("status", order.getStatus());
            orderMap.put("totalPrice", order.getTotalPrice());
            orderMap.put("createdAt", order.getCreatedAt());
            result.add(orderMap);
        }
        
        return result;
    }

    @Override
    public Map<String, Object> getRealtimeOrderStats(String startDate, String endDate) {
        Map<String, Object> cached = (Map<String, Object>) redisTemplate.opsForValue().get(CACHE_KEY_ORDERS);
        if (cached != null) {
            return cached;
        }

        Map<String, Object> orders = calculateRealtimeOrdersData();
        redisTemplate.opsForValue().set(CACHE_KEY_ORDERS, orders, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
        return orders;
    }

    @Override
    public Map<String, Object> getActiveMerchants(String date) {
        Map<String, Object> cached = (Map<String, Object>) redisTemplate.opsForValue().get(CACHE_KEY_MERCHANTS);
        if (cached != null) {
            return cached;
        }

        Map<String, Object> merchants = calculateActiveMerchantsData();
        redisTemplate.opsForValue().set(CACHE_KEY_MERCHANTS, merchants, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
        return merchants;
    }

    @Override
    public Map<String, Object> getUserRetention(String startDate, String endDate) {
        Map<String, Object> cached = (Map<String, Object>) redisTemplate.opsForValue().get(CACHE_KEY_RETENTION);
        if (cached != null) {
            return cached;
        }

        Map<String, Object> retention = calculateUserRetentionData();
        redisTemplate.opsForValue().set(CACHE_KEY_RETENTION, retention, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
        return retention;
    }

    @Override
    public void refreshCache() {
        refreshRealtimeData();
    }

    public Map<String, Object> getRealtimeMetrics(String metricType) {
        String cacheKey = "bi:realtime:metrics:" + metricType;
        Map<String, Object> cached = (Map<String, Object>) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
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

        redisTemplate.opsForValue().set(cacheKey, metrics, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
        return metrics;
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
        redisTemplate.opsForValue().set(CACHE_KEY_GMV, gmv, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
        log.debug("刷新 GMV 数据：{}", gmv);
    }

    private void refreshOrders() {
        Map<String, Object> orders = calculateRealtimeOrdersData();
        redisTemplate.opsForValue().set(CACHE_KEY_ORDERS, orders, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
        log.debug("刷新订单数据");
    }

    private void refreshMerchants() {
        Map<String, Object> merchants = calculateActiveMerchantsData();
        redisTemplate.opsForValue().set(CACHE_KEY_MERCHANTS, merchants, CACHE_TTL_SECONDS, TimeUnit.SECONDS);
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
