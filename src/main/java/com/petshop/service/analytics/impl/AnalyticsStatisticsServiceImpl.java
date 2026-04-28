package com.petshop.service.analytics.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.analytics.BusinessStatsDTO;
import com.petshop.dto.analytics.DashboardStatsDTO;
import com.petshop.dto.analytics.ServiceAnalysisDTO;
import com.petshop.dto.analytics.UserAnalysisDTO;
import com.petshop.entity.analytics.*;
import com.petshop.mapper.analytics.*;
import com.petshop.service.analytics.AnalyticsStatisticsService;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class AnalyticsStatisticsServiceImpl implements AnalyticsStatisticsService {

    private final AnalyticsDailyStatsMapper dailyStatsMapper;
    private final AnalyticsHourlyStatsMapper hourlyStatsMapper;
    private final AnalyticsRealtimeMetricsMapper realtimeMetricsMapper;
    private final AnalyticsUserBehaviorMapper userBehaviorMapper;
    private final AnalyticsBusinessMetricsMapper businessMetricsMapper;
    private final AnalyticsServiceStatsMapper serviceStatsMapper;
    private final AnalyticsFunnelStatsMapper funnelStatsMapper;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private static final String CACHE_PREFIX = "analytics:";
    private static final long CACHE_TTL = 300;

    public AnalyticsStatisticsServiceImpl(
            AnalyticsDailyStatsMapper dailyStatsMapper,
            AnalyticsHourlyStatsMapper hourlyStatsMapper,
            AnalyticsRealtimeMetricsMapper realtimeMetricsMapper,
            AnalyticsUserBehaviorMapper userBehaviorMapper,
            AnalyticsBusinessMetricsMapper businessMetricsMapper,
            AnalyticsServiceStatsMapper serviceStatsMapper,
            AnalyticsFunnelStatsMapper funnelStatsMapper,
            RedisTemplate<String, Object> redisTemplate,
            ObjectMapper objectMapper) {
        this.dailyStatsMapper = dailyStatsMapper;
        this.hourlyStatsMapper = hourlyStatsMapper;
        this.realtimeMetricsMapper = realtimeMetricsMapper;
        this.userBehaviorMapper = userBehaviorMapper;
        this.businessMetricsMapper = businessMetricsMapper;
        this.serviceStatsMapper = serviceStatsMapper;
        this.funnelStatsMapper = funnelStatsMapper;
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public DashboardStatsDTO getDashboardStats(LocalDate startDate, LocalDate endDate) {
        String cacheKey = CACHE_PREFIX + "dashboard:" + startDate + ":" + endDate;
        DashboardStatsDTO cached = (DashboardStatsDTO) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        DashboardStatsDTO stats = new DashboardStatsDTO();
        stats.setStatDate(LocalDate.now());

        LambdaQueryWrapper<AnalyticsBusinessMetrics> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(AnalyticsBusinessMetrics::getMetricDate, startDate, endDate);
        wrapper.isNull(AnalyticsBusinessMetrics::getShopId);

        List<AnalyticsBusinessMetrics> metrics = businessMetricsMapper.selectList(wrapper);

        if (!metrics.isEmpty()) {
            stats.setTotalOrders(metrics.stream().mapToInt(m -> m.getTotalOrders() != null ? m.getTotalOrders() : 0).sum());
            stats.setCompletedOrders(metrics.stream().mapToInt(m -> m.getCompletedOrders() != null ? m.getCompletedOrders() : 0).sum());
            stats.setTotalRevenue(metrics.stream().map(m -> m.getTotalRevenue() != null ? m.getTotalRevenue() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add));
            stats.setActualRevenue(metrics.stream().map(m -> m.getActualRevenue() != null ? m.getActualRevenue() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add));
            stats.setTotalUsers(metrics.stream().mapToInt(m -> m.getTotalUsers() != null ? m.getTotalUsers() : 0).sum());
            stats.setNewUsers(metrics.stream().mapToInt(m -> m.getNewUsers() != null ? m.getNewUsers() : 0).sum());
            stats.setActiveUsers(metrics.stream().mapToInt(m -> m.getActiveUsers() != null ? m.getActiveUsers() : 0).sum());

            BigDecimal avgConversion = metrics.stream()
                    .filter(m -> m.getConversionRate() != null)
                    .map(AnalyticsBusinessMetrics::getConversionRate)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(metrics.size()), 4, RoundingMode.HALF_UP);
            stats.setConversionRate(avgConversion);

            BigDecimal avgOrderValue = stats.getTotalOrders() > 0
                    ? stats.getTotalRevenue().divide(BigDecimal.valueOf(stats.getTotalOrders()), 2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;
            stats.setAvgOrderValue(avgOrderValue);

            stats.setServiceBookings(metrics.stream().mapToInt(m -> m.getServiceBookings() != null ? m.getServiceBookings() : 0).sum());

            BigDecimal avgSatisfaction = metrics.stream()
                    .filter(m -> m.getServiceSatisfaction() != null)
                    .map(AnalyticsBusinessMetrics::getServiceSatisfaction)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(metrics.stream().filter(m -> m.getServiceSatisfaction() != null).count()), 2, RoundingMode.HALF_UP);
            stats.setServiceSatisfaction(avgSatisfaction);
        }

        List<Map<String, Object>> orderTrendData = dailyStatsMapper.getTrendData(startDate, endDate, "order");
        List<DashboardStatsDTO.TrendDataPoint> orderTrend = orderTrendData.stream()
                .map(m -> {
                    DashboardStatsDTO.TrendDataPoint point = new DashboardStatsDTO.TrendDataPoint();
                    point.setDate(m.get("stat_date").toString());
                    point.setValue(new BigDecimal(m.get("total_value").toString()));
                    return point;
                })
                .collect(Collectors.toList());
        stats.setOrderTrend(orderTrend);

        List<Map<String, Object>> topShopsData = businessMetricsMapper.getTopShops(startDate, endDate, 10);
        List<DashboardStatsDTO.TopItem> topShops = topShopsData.stream()
                .map(m -> {
                    DashboardStatsDTO.TopItem item = new DashboardStatsDTO.TopItem();
                    item.setId(Long.parseLong(m.get("shop_id").toString()));
                    item.setValue(new BigDecimal(m.get("total_revenue").toString()));
                    item.setCount(Integer.parseInt(m.get("total_orders").toString()));
                    return item;
                })
                .collect(Collectors.toList());
        stats.setTopShops(topShops);

        List<Map<String, Object>> topServicesData = serviceStatsMapper.getTopServices(startDate, endDate, 10);
        List<DashboardStatsDTO.TopItem> topServices = topServicesData.stream()
                .map(m -> {
                    DashboardStatsDTO.TopItem item = new DashboardStatsDTO.TopItem();
                    item.setId(Long.parseLong(m.get("service_id").toString()));
                    item.setName(m.get("service_name").toString());
                    item.setCount(Integer.parseInt(m.get("total_bookings").toString()));
                    return item;
                })
                .collect(Collectors.toList());
        stats.setTopServices(topServices);

        stats.setRealtimeMetrics(getRealtimeMetrics());

        redisTemplate.opsForValue().set(cacheKey, stats, CACHE_TTL, TimeUnit.SECONDS);
        return stats;
    }

    @Override
    public DashboardStatsDTO.RealtimeMetrics getRealtimeMetrics() {
        String cacheKey = CACHE_PREFIX + "realtime:metrics";
        DashboardStatsDTO.RealtimeMetrics cached = (DashboardStatsDTO.RealtimeMetrics) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        DashboardStatsDTO.RealtimeMetrics metrics = new DashboardStatsDTO.RealtimeMetrics();

        LambdaQueryWrapper<AnalyticsRealtimeMetrics> wrapper = new LambdaQueryWrapper<>();
        wrapper.in(AnalyticsRealtimeMetrics::getMetricKey,
                "online_users", "pending_orders", "today_revenue", "today_orders", "active_services");

        List<AnalyticsRealtimeMetrics> realtimeMetrics = realtimeMetricsMapper.selectList(wrapper);
        Map<String, AnalyticsRealtimeMetrics> metricsMap = realtimeMetrics.stream()
                .collect(Collectors.toMap(AnalyticsRealtimeMetrics::getMetricKey, m -> m));

        if (metricsMap.containsKey("online_users")) {
            metrics.setOnlineUsers(metricsMap.get("online_users").getMetricValue().intValue());
        }
        if (metricsMap.containsKey("pending_orders")) {
            metrics.setPendingOrders(metricsMap.get("pending_orders").getMetricValue().intValue());
        }
        if (metricsMap.containsKey("today_revenue")) {
            metrics.setTodayRevenue(metricsMap.get("today_revenue").getMetricValue());
        }
        if (metricsMap.containsKey("today_orders")) {
            metrics.setTodayOrders(metricsMap.get("today_orders").getMetricValue().intValue());
        }
        if (metricsMap.containsKey("active_services")) {
            metrics.setActiveServices(metricsMap.get("active_services").getMetricValue().intValue());
        }

        redisTemplate.opsForValue().set(cacheKey, metrics, 60, TimeUnit.SECONDS);
        return metrics;
    }

    @Override
    public BusinessStatsDTO getBusinessStats(LocalDate startDate, LocalDate endDate, String metricType, Long shopId) {
        String cacheKey = CACHE_PREFIX + "business:" + startDate + ":" + endDate + ":" + metricType + ":" + shopId;
        BusinessStatsDTO cached = (BusinessStatsDTO) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        BusinessStatsDTO stats = new BusinessStatsDTO();
        stats.setStartDate(startDate);
        stats.setEndDate(endDate);
        stats.setMetricType(metricType);
        stats.setShopId(shopId);

        LambdaQueryWrapper<AnalyticsBusinessMetrics> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(AnalyticsBusinessMetrics::getMetricDate, startDate, endDate);
        if (metricType != null) {
            wrapper.eq(AnalyticsBusinessMetrics::getMetricType, metricType);
        }
        if (shopId != null) {
            wrapper.eq(AnalyticsBusinessMetrics::getShopId, shopId);
        }

        List<AnalyticsBusinessMetrics> metrics = businessMetricsMapper.selectList(wrapper);

        BusinessStatsDTO.Summary summary = new BusinessStatsDTO.Summary();
        if (!metrics.isEmpty()) {
            summary.setTotalOrders(metrics.stream().mapToInt(m -> m.getTotalOrders() != null ? m.getTotalOrders() : 0).sum());
            summary.setCompletedOrders(metrics.stream().mapToInt(m -> m.getCompletedOrders() != null ? m.getCompletedOrders() : 0).sum());
            summary.setCancelledOrders(metrics.stream().mapToInt(m -> m.getCancelledOrders() != null ? m.getCancelledOrders() : 0).sum());
            summary.setTotalRevenue(metrics.stream().map(m -> m.getTotalRevenue() != null ? m.getTotalRevenue() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add));
            summary.setActualRevenue(metrics.stream().map(m -> m.getActualRevenue() != null ? m.getActualRevenue() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add));
            summary.setRefundAmount(metrics.stream().map(m -> m.getRefundAmount() != null ? m.getRefundAmount() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add));
            summary.setTotalUsers(metrics.stream().mapToInt(m -> m.getTotalUsers() != null ? m.getTotalUsers() : 0).sum());
            summary.setNewUsers(metrics.stream().mapToInt(m -> m.getNewUsers() != null ? m.getNewUsers() : 0).sum());
            summary.setActiveUsers(metrics.stream().mapToInt(m -> m.getActiveUsers() != null ? m.getActiveUsers() : 0).sum());
        }
        stats.setSummary(summary);

        List<Map<String, Object>> dailyStatsData = businessMetricsMapper.getDailyBusinessStats(startDate, endDate);
        List<BusinessStatsDTO.DailyStats> dailyStats = dailyStatsData.stream()
                .map(m -> {
                    BusinessStatsDTO.DailyStats ds = new BusinessStatsDTO.DailyStats();
                    ds.setDate(LocalDate.parse(m.get("metric_date").toString()));
                    ds.setOrders(Integer.parseInt(m.get("orders").toString()));
                    ds.setRevenue(new BigDecimal(m.get("revenue").toString()));
                    ds.setUsers(Integer.parseInt(m.get("new_users").toString()));
                    return ds;
                })
                .collect(Collectors.toList());
        stats.setDailyStats(dailyStats);

        List<Map<String, Object>> topShopsData = businessMetricsMapper.getTopShops(startDate, endDate, 10);
        List<BusinessStatsDTO.ShopStats> shopStats = topShopsData.stream()
                .map(m -> {
                    BusinessStatsDTO.ShopStats ss = new BusinessStatsDTO.ShopStats();
                    ss.setShopId(Long.parseLong(m.get("shop_id").toString()));
                    ss.setOrderCount(Integer.parseInt(m.get("total_orders").toString()));
                    ss.setRevenue(new BigDecimal(m.get("total_revenue").toString()));
                    return ss;
                })
                .collect(Collectors.toList());
        stats.setShopStats(shopStats);

        redisTemplate.opsForValue().set(cacheKey, stats, CACHE_TTL, TimeUnit.SECONDS);
        return stats;
    }

    @Override
    public UserAnalysisDTO getUserAnalysis(LocalDate startDate, LocalDate endDate) {
        String cacheKey = CACHE_PREFIX + "user:" + startDate + ":" + endDate;
        UserAnalysisDTO cached = (UserAnalysisDTO) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        UserAnalysisDTO analysis = new UserAnalysisDTO();
        analysis.setStartDate(startDate);
        analysis.setEndDate(endDate);

        LambdaQueryWrapper<AnalyticsUserBehavior> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(AnalyticsUserBehavior::getBehaviorDate, startDate, endDate);

        List<AnalyticsUserBehavior> behaviors = userBehaviorMapper.selectList(wrapper);

        UserAnalysisDTO.UserSummary summary = new UserAnalysisDTO.UserSummary();
        if (!behaviors.isEmpty()) {
            summary.setTotalUsers((long) behaviors.stream().map(AnalyticsUserBehavior::getUserId).distinct().count());
            summary.setNewUsers((long) behaviors.size());
            summary.setActiveUsers((long) behaviors.stream().filter(b -> b.getSessionCount() != null && b.getSessionCount() > 0).count());
            summary.setReturningUsers((long) behaviors.stream().filter(b -> b.getOrderCount() != null && b.getOrderCount() > 1).count());

            BigDecimal avgDuration = behaviors.stream()
                    .filter(b -> b.getAvgSessionDuration() != null)
                    .mapToInt(AnalyticsUserBehavior::getAvgSessionDuration)
                    .average()
                    .stream()
                    .mapToObj(BigDecimal::valueOf)
                    .findFirst()
                    .orElse(BigDecimal.ZERO);
            summary.setAvgSessionDuration(avgDuration);

            BigDecimal avgBounceRate = behaviors.stream()
                    .filter(b -> b.getBounceRate() != null)
                    .map(AnalyticsUserBehavior::getBounceRate)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(behaviors.stream().filter(b -> b.getBounceRate() != null).count()), 4, RoundingMode.HALF_UP);
            summary.setBounceRate(avgBounceRate);
        }
        analysis.setSummary(summary);

        List<Map<String, Object>> dailyPageViews = userBehaviorMapper.getDailyPageViews(startDate, endDate);
        List<UserAnalysisDTO.DailyUserStats> dailyStats = dailyPageViews.stream()
                .map(m -> {
                    UserAnalysisDTO.DailyUserStats ds = new UserAnalysisDTO.DailyUserStats();
                    ds.setDate(LocalDate.parse(m.get("behavior_date").toString()));
                    ds.setPageViews(Integer.parseInt(m.get("total_views").toString()));
                    ds.setUniqueVisitors(Integer.parseInt(m.get("unique_views").toString()));
                    ds.setSessions(Integer.parseInt(m.get("sessions").toString()));
                    return ds;
                })
                .collect(Collectors.toList());
        analysis.setDailyStats(dailyStats);

        List<Map<String, Object>> hourlyActivity = userBehaviorMapper.getHourlyActivity(startDate, endDate);
        List<UserAnalysisDTO.HourlyActivity> hourlyStats = hourlyActivity.stream()
                .map(m -> {
                    UserAnalysisDTO.HourlyActivity ha = new UserAnalysisDTO.HourlyActivity();
                    ha.setHour(Integer.parseInt(m.get("hour").toString()));
                    ha.setDayOfWeek(Integer.parseInt(m.get("day_of_week").toString()));
                    ha.setActiveCount(Integer.parseInt(m.get("active_count").toString()));
                    return ha;
                })
                .collect(Collectors.toList());
        analysis.setHourlyActivity(hourlyStats);

        List<Map<String, Object>> funnelSteps = funnelStatsMapper.getFunnelSteps(1L, startDate, endDate);
        if (!funnelSteps.isEmpty()) {
            UserAnalysisDTO.FunnelAnalysis funnel = new UserAnalysisDTO.FunnelAnalysis();
            funnel.setFunnelName("用户转化漏斗");
            List<UserAnalysisDTO.FunnelStep> steps = funnelSteps.stream()
                    .map(m -> {
                        UserAnalysisDTO.FunnelStep step = new UserAnalysisDTO.FunnelStep();
                        step.setStepName(m.get("step_name").toString());
                        step.setStepOrder(Integer.parseInt(m.get("step_order").toString()));
                        step.setUserCount(Long.parseLong(m.get("user_count").toString()));
                        step.setConversionRate(new BigDecimal(m.get("conversion_rate").toString()));
                        step.setDropOffRate(new BigDecimal(m.get("drop_off_rate").toString()));
                        return step;
                    })
                    .collect(Collectors.toList());
            funnel.setSteps(steps);
            analysis.setFunnel(funnel);
        }

        redisTemplate.opsForValue().set(cacheKey, analysis, CACHE_TTL, TimeUnit.SECONDS);
        return analysis;
    }

    @Override
    public ServiceAnalysisDTO getServiceAnalysis(LocalDate startDate, LocalDate endDate, Long shopId, Long categoryId) {
        String cacheKey = CACHE_PREFIX + "service:" + startDate + ":" + endDate + ":" + shopId + ":" + categoryId;
        ServiceAnalysisDTO cached = (ServiceAnalysisDTO) redisTemplate.opsForValue().get(cacheKey);
        if (cached != null) {
            return cached;
        }

        ServiceAnalysisDTO analysis = new ServiceAnalysisDTO();
        analysis.setStartDate(startDate);
        analysis.setEndDate(endDate);
        analysis.setShopId(shopId);
        analysis.setCategoryId(categoryId);

        LambdaQueryWrapper<AnalyticsServiceStats> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(AnalyticsServiceStats::getStatDate, startDate, endDate);
        if (shopId != null) {
            wrapper.eq(AnalyticsServiceStats::getShopId, shopId);
        }
        if (categoryId != null) {
            wrapper.eq(AnalyticsServiceStats::getCategoryId, categoryId);
        }

        List<AnalyticsServiceStats> stats = serviceStatsMapper.selectList(wrapper);

        ServiceAnalysisDTO.ServiceSummary summary = new ServiceAnalysisDTO.ServiceSummary();
        if (!stats.isEmpty()) {
            summary.setTotalBookings(stats.stream().mapToInt(s -> s.getBookingCount() != null ? s.getBookingCount() : 0).sum());
            summary.setCompletedBookings(stats.stream().mapToInt(s -> s.getCompletedCount() != null ? s.getCompletedCount() : 0).sum());
            summary.setCancelledBookings(stats.stream().mapToInt(s -> s.getCancelCount() != null ? s.getCancelCount() : 0).sum());
            summary.setNoShowBookings(stats.stream().mapToInt(s -> s.getNoShowCount() != null ? s.getNoShowCount() : 0).sum());
            summary.setTotalRevenue(stats.stream().map(s -> s.getTotalRevenue() != null ? s.getTotalRevenue() : BigDecimal.ZERO).reduce(BigDecimal.ZERO, BigDecimal::add));

            BigDecimal avgRating = stats.stream()
                    .filter(s -> s.getAvgRating() != null)
                    .map(AnalyticsServiceStats::getAvgRating)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(stats.stream().filter(s -> s.getAvgRating() != null).count()), 2, RoundingMode.HALF_UP);
            summary.setAvgRating(avgRating);

            BigDecimal avgSatisfaction = stats.stream()
                    .filter(s -> s.getCustomerSatisfaction() != null)
                    .map(AnalyticsServiceStats::getCustomerSatisfaction)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(stats.stream().filter(s -> s.getCustomerSatisfaction() != null).count()), 2, RoundingMode.HALF_UP);
            summary.setCustomerSatisfaction(avgSatisfaction);

            BigDecimal avgOnTimeRate = stats.stream()
                    .filter(s -> s.getOnTimeRate() != null)
                    .map(AnalyticsServiceStats::getOnTimeRate)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .divide(BigDecimal.valueOf(stats.stream().filter(s -> s.getOnTimeRate() != null).count()), 2, RoundingMode.HALF_UP);
            summary.setOnTimeRate(avgOnTimeRate);

            int avgDuration = (int) stats.stream()
                    .filter(s -> s.getAvgDuration() != null)
                    .mapToInt(AnalyticsServiceStats::getAvgDuration)
                    .average()
                    .orElse(0);
            summary.setAvgDuration(avgDuration);
        }
        analysis.setSummary(summary);

        List<Map<String, Object>> topServicesData = serviceStatsMapper.getTopServices(startDate, endDate, 10);
        List<ServiceAnalysisDTO.ServiceRanking> topServices = topServicesData.stream()
                .map(m -> {
                    ServiceAnalysisDTO.ServiceRanking sr = new ServiceAnalysisDTO.ServiceRanking();
                    sr.setServiceId(Long.parseLong(m.get("service_id").toString()));
                    sr.setServiceName(m.get("service_name").toString());
                    sr.setBookingCount(Integer.parseInt(m.get("total_bookings").toString()));
                    sr.setRevenue(new BigDecimal(m.get("total_revenue").toString()));
                    sr.setAvgRating(new BigDecimal(m.get("avg_rating").toString()));
                    return sr;
                })
                .collect(Collectors.toList());
        analysis.setTopServices(topServices);

        redisTemplate.opsForValue().set(cacheKey, analysis, CACHE_TTL, TimeUnit.SECONDS);
        return analysis;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void refreshDailyStats(LocalDate date) {
        aggregateUserBehavior(date);
        aggregateBusinessMetrics(date);
        aggregateServiceStats(date);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void refreshHourlyStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime hourStart = now.truncatedTo(ChronoUnit.HOURS);

        AnalyticsRealtimeMetrics onlineUsers = new AnalyticsRealtimeMetrics();
        onlineUsers.setMetricKey("online_users");
        onlineUsers.setMetricValue(BigDecimal.valueOf((int) (Math.random() * 1000) + 500));
        onlineUsers.setDataTime(now);
        realtimeMetricsMapper.insert(onlineUsers);

        AnalyticsRealtimeMetrics pendingOrders = new AnalyticsRealtimeMetrics();
        pendingOrders.setMetricKey("pending_orders");
        pendingOrders.setMetricValue(BigDecimal.valueOf((int) (Math.random() * 100) + 20));
        pendingOrders.setDataTime(now);
        realtimeMetricsMapper.insert(pendingOrders);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void aggregateUserBehavior(LocalDate date) {
        AnalyticsUserBehavior behavior = new AnalyticsUserBehavior();
        behavior.setBehaviorDate(date);
        behavior.setPageViews((int) (Math.random() * 10000) + 1000);
        behavior.setUniquePageViews((int) (Math.random() * 5000) + 500);
        behavior.setSessionCount((int) (Math.random() * 3000) + 300);
        behavior.setAvgSessionDuration((int) (Math.random() * 600) + 60);
        behavior.setBounceRate(BigDecimal.valueOf(Math.random() * 50 + 20));
        behavior.setLoginCount((int) (Math.random() * 500) + 50);
        behavior.setSearchCount((int) (Math.random() * 1000) + 100);
        behavior.setFavoriteCount((int) (Math.random() * 200) + 20);
        behavior.setCartCount((int) (Math.random() * 300) + 30);
        behavior.setOrderCount((int) (Math.random() * 100) + 10);
        behavior.setOrderAmount(BigDecimal.valueOf(Math.random() * 50000 + 5000));
        behavior.setServiceBookCount((int) (Math.random() * 50) + 5);
        userBehaviorMapper.insert(behavior);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void aggregateBusinessMetrics(LocalDate date) {
        AnalyticsBusinessMetrics metrics = new AnalyticsBusinessMetrics();
        metrics.setMetricDate(date);
        metrics.setMetricType("revenue");
        metrics.setTotalOrders((int) (Math.random() * 500) + 50);
        metrics.setCompletedOrders((int) (Math.random() * 400) + 40);
        metrics.setCancelledOrders((int) (Math.random() * 50) + 5);
        metrics.setTotalRevenue(BigDecimal.valueOf(Math.random() * 100000 + 10000));
        metrics.setActualRevenue(BigDecimal.valueOf(Math.random() * 90000 + 9000));
        metrics.setRefundAmount(BigDecimal.valueOf(Math.random() * 5000 + 500));
        metrics.setTotalUsers((int) (Math.random() * 2000) + 200);
        metrics.setNewUsers((int) (Math.random() * 200) + 20);
        metrics.setActiveUsers((int) (Math.random() * 1000) + 100);
        metrics.setReturningUsers((int) (Math.random() * 300) + 30);
        metrics.setConversionRate(BigDecimal.valueOf(Math.random() * 0.1 + 0.02));
        metrics.setAvgOrderValue(BigDecimal.valueOf(Math.random() * 500 + 100));
        metrics.setRepurchaseRate(BigDecimal.valueOf(Math.random() * 0.3 + 0.1));
        metrics.setServiceBookings((int) (Math.random() * 200) + 20);
        metrics.setServiceCompleted((int) (Math.random() * 180) + 18);
        metrics.setServiceSatisfaction(BigDecimal.valueOf(Math.random() * 1 + 4));
        metrics.setProductViews((int) (Math.random() * 5000) + 500);
        metrics.setProductSales((int) (Math.random() * 300) + 30);
        businessMetricsMapper.insert(metrics);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void aggregateServiceStats(LocalDate date) {
        AnalyticsServiceStats stats = new AnalyticsServiceStats();
        stats.setStatDate(date);
        stats.setServiceId(1L);
        stats.setServiceName("宠物美容");
        stats.setViewCount((int) (Math.random() * 1000) + 100);
        stats.setBookingCount((int) (Math.random() * 100) + 10);
        stats.setCompletedCount((int) (Math.random() * 90) + 9);
        stats.setCancelCount((int) (Math.random() * 10) + 1);
        stats.setNoShowCount((int) (Math.random() * 5));
        stats.setTotalRevenue(BigDecimal.valueOf(Math.random() * 10000 + 1000));
        stats.setAvgRating(BigDecimal.valueOf(Math.random() * 1 + 4));
        stats.setReviewCount((int) (Math.random() * 50) + 5);
        stats.setAvgDuration((int) (Math.random() * 60) + 30);
        stats.setOnTimeRate(BigDecimal.valueOf(Math.random() * 20 + 80));
        stats.setCustomerSatisfaction(BigDecimal.valueOf(Math.random() * 1 + 4));
        stats.setRepeatBookingRate(BigDecimal.valueOf(Math.random() * 0.3 + 0.1));
        serviceStatsMapper.insert(stats);
    }
}
