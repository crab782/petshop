package com.petshop.service.platform.impl;

import com.petshop.dto.platform.*;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.platform.DataStatisticsService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

/**
 * 数据统计服务实现类
 */
@Slf4j
@Service
public class DataStatisticsServiceImpl implements DataStatisticsService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private ReviewMapper reviewMapper;

    @Autowired
    private PetMapper petMapper;

    @Autowired
    private ServiceCategoryMapper serviceCategoryMapper;

    @Autowired
    private ProductCategoryMapper productCategoryMapper;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Override
    @Cacheable(value = "stats", key = "'overview'", unless = "#result == null")
    public DataOverviewDTO getOverview() {
        log.info("获取概览数据");
        DataOverviewDTO dto = new DataOverviewDTO();

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();

        dto.setTotalUsers(userMapper.selectCount(null));
        dto.setTotalMerchants(merchantMapper.selectCount(null));
        dto.setTotalOrders(getTotalOrders());
        dto.setTotalReviews(reviewMapper.selectCount(null));

        LambdaQueryWrapper<User> newUserWrapper = new LambdaQueryWrapper<>();
        newUserWrapper.ge(User::getCreatedAt, todayStart).le(User::getCreatedAt, todayEnd);
        dto.setTodayNewUsers(Math.toIntExact(userMapper.selectCount(newUserWrapper)));

        LambdaQueryWrapper<Merchant> pendingMerchantWrapper = new LambdaQueryWrapper<>();
        pendingMerchantWrapper.eq(Merchant::getStatus, "pending");
        dto.setPendingMerchants(Math.toIntExact(merchantMapper.selectCount(pendingMerchantWrapper)));

        dto.setTodayOrders(countTodayOrders(todayStart, todayEnd));
        dto.setTodayServiceOrders(countTodayServiceOrders(todayStart, todayEnd));
        dto.setTodayProductOrders(countTodayProductOrders(todayStart, todayEnd));

        dto.setMonthRevenue(calculateMonthRevenue(monthStart));
        dto.setMonthServiceRevenue(calculateMonthServiceRevenue(monthStart));
        dto.setMonthProductRevenue(calculateMonthProductRevenue(monthStart));

        Double avgRating = reviewMapper.getAverageRating();
        dto.setAverageRating(avgRating != null ? Math.round(avgRating * 10) / 10.0 : 0.0);

        dto.setActiveMerchants(countActiveMerchants());
        dto.setActiveUsers(countActiveUsers());

        return dto;
    }

    @Override
    @Cacheable(value = "stats", key = "'revenue_' + #startDate + '_' + #endDate", unless = "#result == null")
    public RevenueStatsDTO getRevenueStats(LocalDate startDate, LocalDate endDate) {
        log.info("获取营收统计：{} 至 {}", startDate, endDate);
        RevenueStatsDTO dto = new RevenueStatsDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        BigDecimal serviceRevenue = calculateServiceRevenue(start, end);
        BigDecimal productRevenue = calculateProductRevenue(start, end);
        BigDecimal totalRevenue = serviceRevenue.add(productRevenue);

        Long serviceOrderCount = countServiceOrders(start, end);
        Long productOrderCount = countProductOrders(start, end);
        Long totalOrders = serviceOrderCount + productOrderCount;

        dto.setTotalRevenue(totalRevenue);
        dto.setServiceRevenue(serviceRevenue);
        dto.setProductRevenue(productRevenue);
        dto.setTotalOrders(totalOrders);
        dto.setServiceOrderCount(serviceOrderCount);
        dto.setProductOrderCount(productOrderCount);

        if (totalOrders > 0) {
            dto.setAverageOrderValue(totalRevenue.divide(BigDecimal.valueOf(totalOrders), 2, BigDecimal.ROUND_HALF_UP));
        } else {
            dto.setAverageOrderValue(BigDecimal.ZERO);
        }

        dto.setDailyRevenue(calculateDailyRevenue(start, end));
        dto.setWeeklyStats(calculateWeeklyRevenue(start, end));
        dto.setMonthlyStats(calculateMonthlyRevenue(start, end));

        RevenueStatsDTO.RevenueComposition composition = new RevenueStatsDTO.RevenueComposition();
        if (totalRevenue.compareTo(BigDecimal.ZERO) > 0) {
            composition.setServicePercentage(Math.round(serviceRevenue.doubleValue() / totalRevenue.doubleValue() * 100 * 100) / 100.0);
            composition.setProductPercentage(Math.round(productRevenue.doubleValue() / totalRevenue.doubleValue() * 100 * 100) / 100.0);
        } else {
            composition.setServicePercentage(0.0);
            composition.setProductPercentage(0.0);
        }
        dto.setComposition(composition);

        dto.setGrowthRate(calculateGrowthRate(startDate, endDate));

        return dto;
    }

    @Override
    @Cacheable(value = "stats", key = "'orders_' + #startDate + '_' + #endDate", unless = "#result == null")
    public OrderStatsDTO getOrderStats(LocalDate startDate, LocalDate endDate) {
        log.info("获取订单统计：{} 至 {}", startDate, endDate);
        OrderStatsDTO dto = new OrderStatsDTO();

        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);

        Long serviceOrders = countServiceOrders(start, end);
        Long productOrders = countProductOrders(start, end);
        Long totalOrders = serviceOrders + productOrders;

        dto.setTotalOrders(totalOrders);
        dto.setServiceOrderCount(serviceOrders);
        dto.setProductOrderCount(productOrders);

        Map<String, Long> statusDist = calculateOrderStatusDistribution(start, end);
        dto.setStatusDistribution(statusDist);

        dto.setPendingOrders(statusDist.getOrDefault("pending", 0L));
        dto.setCompletedOrders(statusDist.getOrDefault("completed", 0L));
        dto.setCancelledOrders(statusDist.getOrDefault("cancelled", 0L));

        if (totalOrders > 0) {
            dto.setCompletionRate(Math.round(dto.getCompletedOrders().doubleValue() / totalOrders * 100 * 100) / 100.0);
            dto.setCancellationRate(Math.round(dto.getCancelledOrders().doubleValue() / totalOrders * 100 * 100) / 100.0);
        } else {
            dto.setCompletionRate(0.0);
            dto.setCancellationRate(0.0);
        }

        Map<String, Long> typeDist = new HashMap<>();
        typeDist.put("service", serviceOrders);
        typeDist.put("product", productOrders);
        dto.setTypeDistribution(typeDist);

        dto.setDailyOrders(calculateDailyOrders(start, end));
        dto.setHourlyDistribution(calculateHourlyDistribution(start, end));

        return dto;
    }

    @Override
    @Cacheable(value = "stats", key = "'users_' + #startDate + '_' + #endDate", unless = "#result == null")
    public UserStatsDTO getUserStats(LocalDate startDate, LocalDate endDate) {
        log.info("获取用户统计：{} 至 {}", startDate, endDate);
        UserStatsDTO dto = new UserStatsDTO();

        dto.setTotalUsers(userMapper.selectCount(null));

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        LambdaQueryWrapper<User> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.ge(User::getCreatedAt, todayStart).le(User::getCreatedAt, todayEnd);
        dto.setTodayNewUsers(Math.toIntExact(userMapper.selectCount(todayWrapper)));

        LocalDateTime weekStart = LocalDate.now().with(DayOfWeek.MONDAY).atStartOfDay();
        LambdaQueryWrapper<User> weekWrapper = new LambdaQueryWrapper<>();
        weekWrapper.ge(User::getCreatedAt, weekStart);
        dto.setWeekNewUsers(Math.toIntExact(userMapper.selectCount(weekWrapper)));

        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LambdaQueryWrapper<User> monthWrapper = new LambdaQueryWrapper<>();
        monthWrapper.ge(User::getCreatedAt, monthStart);
        dto.setMonthNewUsers(Math.toIntExact(userMapper.selectCount(monthWrapper)));

        dto.setActiveUsers(countActiveUsers());
        dto.setMonthlyActiveUsers(countMonthlyActiveUsers());

        dto.setRetentionRate(calculateRetentionRate(startDate, endDate, 30));
        dto.setDailyRetentionRate(calculateRetentionRate(startDate, endDate, 1));
        dto.setWeeklyRetentionRate(calculateRetentionRate(startDate, endDate, 7));
        dto.setMonthlyRetentionRate(calculateRetentionRate(startDate, endDate, 30));

        dto.setNewUserTrend(calculateNewUserTrend(startDate, endDate));
        dto.setActiveUserTrend(calculateActiveUserTrend(startDate, endDate));
        dto.setGrowthStats(calculateUserGrowthStats(startDate, endDate));

        return dto;
    }

    @Override
    @Cacheable(value = "stats", key = "'shops_' + #startDate + '_' + #endDate", unless = "#result == null")
    public ShopStatsDTO getShopStats(LocalDate startDate, LocalDate endDate) {
        log.info("获取店铺统计：{} 至 {}", startDate, endDate);
        ShopStatsDTO dto = new ShopStatsDTO();

        dto.setTotalShops(merchantMapper.selectCount(null));

        LambdaQueryWrapper<Merchant> approvedWrapper = new LambdaQueryWrapper<>();
        approvedWrapper.eq(Merchant::getStatus, "approved");
        dto.setApprovedShops(Math.toIntExact(merchantMapper.selectCount(approvedWrapper)));

        LambdaQueryWrapper<Merchant> pendingWrapper = new LambdaQueryWrapper<>();
        pendingWrapper.eq(Merchant::getStatus, "pending");
        dto.setPendingShops(Math.toIntExact(merchantMapper.selectCount(pendingWrapper)));

        LambdaQueryWrapper<Merchant> rejectedWrapper = new LambdaQueryWrapper<>();
        rejectedWrapper.eq(Merchant::getStatus, "rejected");
        dto.setRejectedShops(Math.toIntExact(merchantMapper.selectCount(rejectedWrapper)));

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        LambdaQueryWrapper<Merchant> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.ge(Merchant::getCreatedAt, todayStart).le(Merchant::getCreatedAt, todayEnd);
        dto.setTodayNewShops(Math.toIntExact(merchantMapper.selectCount(todayWrapper)));

        LocalDateTime weekStart = LocalDate.now().with(DayOfWeek.MONDAY).atStartOfDay();
        LambdaQueryWrapper<Merchant> weekWrapper = new LambdaQueryWrapper<>();
        weekWrapper.ge(Merchant::getCreatedAt, weekStart);
        dto.setWeekNewShops(Math.toIntExact(merchantMapper.selectCount(weekWrapper)));

        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LambdaQueryWrapper<Merchant> monthWrapper = new LambdaQueryWrapper<>();
        monthWrapper.ge(Merchant::getCreatedAt, monthStart);
        dto.setMonthNewShops(Math.toIntExact(merchantMapper.selectCount(monthWrapper)));

        dto.setActiveShops(countActiveShops());

        Map<String, Integer> statusDist = new HashMap<>();
        statusDist.put("approved", dto.getApprovedShops());
        statusDist.put("pending", dto.getPendingShops());
        statusDist.put("rejected", dto.getRejectedShops());
        dto.setStatusDistribution(statusDist);

        dto.setRegionDistribution(calculateRegionDistribution());
        dto.setGrowthStats(calculateShopGrowthStats(startDate, endDate));
        dto.setRatingStats(calculateShopRatingStats());

        return dto;
    }

    @Override
    @Cacheable(value = "stats", key = "'products_' + #startDate + '_' + #endDate", unless = "#result == null")
    public ProductStatsDTO getProductStats(LocalDate startDate, LocalDate endDate) {
        log.info("获取商品统计：{} 至 {}", startDate, endDate);
        ProductStatsDTO dto = new ProductStatsDTO();

        dto.setTotalProducts(productMapper.selectCount(null));

        LambdaQueryWrapper<Product> onSaleWrapper = new LambdaQueryWrapper<>();
        onSaleWrapper.eq(Product::getStatus, "on_sale");
        dto.setOnSaleProducts(Math.toIntExact(productMapper.selectCount(onSaleWrapper)));

        LambdaQueryWrapper<Product> offSaleWrapper = new LambdaQueryWrapper<>();
        offSaleWrapper.eq(Product::getStatus, "off_sale");
        dto.setOffSaleProducts(Math.toIntExact(productMapper.selectCount(offSaleWrapper)));

        dto.setLowStockProducts(countLowStockProducts());

        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        LambdaQueryWrapper<Product> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.ge(Product::getCreatedAt, todayStart).le(Product::getCreatedAt, todayEnd);
        dto.setTodayNewProducts(Math.toIntExact(productMapper.selectCount(todayWrapper)));

        LocalDateTime weekStart = LocalDate.now().with(DayOfWeek.MONDAY).atStartOfDay();
        LambdaQueryWrapper<Product> weekWrapper = new LambdaQueryWrapper<>();
        weekWrapper.ge(Product::getCreatedAt, weekStart);
        dto.setWeekNewProducts(Math.toIntExact(productMapper.selectCount(weekWrapper)));

        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LambdaQueryWrapper<Product> monthWrapper = new LambdaQueryWrapper<>();
        monthWrapper.ge(Product::getCreatedAt, monthStart);
        dto.setMonthNewProducts(Math.toIntExact(productMapper.selectCount(monthWrapper)));

        dto.setCategoryDistribution(calculateCategoryDistribution());
        dto.setPriceRangeDistribution(calculatePriceRangeDistribution());
        dto.setTopSalesProducts(getTopSalesProducts(10));
        dto.setTopRevenueProducts(getTopRevenueProducts(10));
        dto.setGrowthStats(calculateProductGrowthStats(startDate, endDate));

        return dto;
    }

    @Override
    @Async
    public CompletableFuture<DataOverviewDTO> getOverviewAsync() {
        return CompletableFuture.completedFuture(getOverview());
    }

    @Override
    @Async
    public CompletableFuture<RevenueStatsDTO> getRevenueStatsAsync(LocalDate startDate, LocalDate endDate) {
        return CompletableFuture.supplyAsync(() -> getRevenueStats(startDate, endDate));
    }

    @Override
    @Async
    public CompletableFuture<OrderStatsDTO> getOrderStatsAsync(LocalDate startDate, LocalDate endDate) {
        return CompletableFuture.supplyAsync(() -> getOrderStats(startDate, endDate));
    }

    @Override
    @CacheEvict(value = "stats", allEntries = true)
    public void clearCache() {
        log.info("清除所有统计缓存");
    }

    private Long getTotalOrders() {
        Long appointmentCount = appointmentMapper.selectCount(null);
        Long productOrderCount = productOrderMapper.selectCount(null);
        return appointmentCount + productOrderCount;
    }

    private Integer countTodayOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        Long serviceCount = appointmentMapper.selectCount(serviceWrapper);

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        Long productCount = productOrderMapper.selectCount(productWrapper);

        return Math.toIntExact(serviceCount + productCount);
    }

    private Integer countTodayServiceOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        return Math.toIntExact(appointmentMapper.selectCount(wrapper));
    }

    private Integer countTodayProductOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        return Math.toIntExact(productOrderMapper.selectCount(wrapper));
    }

    private BigDecimal calculateMonthRevenue(LocalDateTime monthStart) {
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, monthStart)
                    .in(Appointment::getStatus, Arrays.asList("completed", "paid"));
        List<Appointment> serviceOrders = appointmentMapper.selectList(serviceWrapper);
        BigDecimal serviceRevenue = serviceOrders.stream()
                .map(Appointment::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, monthStart)
                     .in(ProductOrder::getStatus, Arrays.asList("completed", "paid", "shipped"));
        List<ProductOrder> productOrders = productOrderMapper.selectList(productWrapper);
        BigDecimal productRevenue = productOrders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return serviceRevenue.add(productRevenue);
    }

    private BigDecimal calculateMonthServiceRevenue(LocalDateTime monthStart) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(Appointment::getCreatedAt, monthStart)
               .in(Appointment::getStatus, Arrays.asList("completed", "paid"));
        List<Appointment> orders = appointmentMapper.selectList(wrapper);
        return orders.stream()
                .map(Appointment::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateMonthProductRevenue(LocalDateTime monthStart) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(ProductOrder::getCreatedAt, monthStart)
               .in(ProductOrder::getStatus, Arrays.asList("completed", "paid", "shipped"));
        List<ProductOrder> orders = productOrderMapper.selectList(wrapper);
        return orders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private Integer countActiveMerchants() {
        LocalDateTime weekAgo = LocalDateTime.now().minusWeeks(1);
        
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, weekAgo)
                     .eq(Appointment::getStatus, "completed");
        List<Integer> serviceMerchantIds = appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getMerchantId).distinct().toList();

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, weekAgo)
                     .eq(ProductOrder::getStatus, "completed");
        List<Integer> productMerchantIds = productOrderMapper.selectList(productWrapper)
                .stream().map(ProductOrder::getMerchantId).distinct().toList();

        Set<Integer> allMerchantIds = new HashSet<>();
        allMerchantIds.addAll(serviceMerchantIds);
        allMerchantIds.addAll(productMerchantIds);

        return allMerchantIds.size();
    }

    private Integer countActiveUsers() {
        LocalDateTime weekAgo = LocalDateTime.now().minusWeeks(1);
        
        Set<Integer> userIds = new HashSet<>();
        
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, weekAgo);
        userIds.addAll(appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getUserId).distinct().toList());

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, weekAgo);
        userIds.addAll(productOrderMapper.selectList(productWrapper)
                .stream().map(ProductOrder::getUserId).distinct().toList());

        return userIds.size();
    }

    private Integer countMonthlyActiveUsers() {
        LocalDateTime monthAgo = LocalDateTime.now().minusMonths(1);
        
        Set<Integer> userIds = new HashSet<>();
        
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, monthAgo);
        userIds.addAll(appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getUserId).distinct().toList());

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, monthAgo);
        userIds.addAll(productOrderMapper.selectList(productWrapper)
                .stream().map(ProductOrder::getUserId).distinct().toList());

        return userIds.size();
    }

    private BigDecimal calculateServiceRevenue(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end)
               .in(Appointment::getStatus, Arrays.asList("completed", "paid"));
        List<Appointment> orders = appointmentMapper.selectList(wrapper);
        return orders.stream()
                .map(Appointment::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateProductRevenue(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end)
               .in(ProductOrder::getStatus, Arrays.asList("completed", "paid", "shipped"));
        List<ProductOrder> orders = productOrderMapper.selectList(wrapper);
        return orders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private Long countServiceOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        return appointmentMapper.selectCount(wrapper);
    }

    private Long countProductOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        return productOrderMapper.selectCount(wrapper);
    }

    private Map<String, Long> calculateOrderStatusDistribution(LocalDateTime start, LocalDateTime end) {
        Map<String, Long> distribution = new HashMap<>();
        
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        List<Appointment> serviceOrders = appointmentMapper.selectList(serviceWrapper);
        
        serviceOrders.forEach(order -> {
            String status = order.getStatus();
            distribution.put(status, distribution.getOrDefault(status, 0L) + 1);
        });

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        List<ProductOrder> productOrders = productOrderMapper.selectList(productWrapper);
        
        productOrders.forEach(order -> {
            String status = order.getStatus();
            distribution.put(status, distribution.getOrDefault(status, 0L) + 1);
        });

        return distribution;
    }

    private Map<String, BigDecimal> calculateDailyRevenue(LocalDateTime start, LocalDateTime end) {
        Map<String, BigDecimal> dailyRevenue = new TreeMap<>();
        for (LocalDate date = start.toLocalDate(); !date.isAfter(end.toLocalDate()); date = date.plusDays(1)) {
            dailyRevenue.put(date.format(DATE_FORMATTER), BigDecimal.ZERO);
        }

        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end)
                     .in(Appointment::getStatus, Arrays.asList("completed", "paid"));
        appointmentMapper.selectList(serviceWrapper).forEach(order -> {
            if (order.getCreatedAt() != null && order.getTotalPrice() != null) {
                String date = order.getCreatedAt().toLocalDate().format(DATE_FORMATTER);
                if (dailyRevenue.containsKey(date)) {
                    dailyRevenue.put(date, dailyRevenue.get(date).add(order.getTotalPrice()));
                }
            }
        });

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end)
                     .in(ProductOrder::getStatus, Arrays.asList("completed", "paid", "shipped"));
        productOrderMapper.selectList(productWrapper).forEach(order -> {
            if (order.getCreatedAt() != null && order.getTotalPrice() != null) {
                String date = order.getCreatedAt().toLocalDate().format(DATE_FORMATTER);
                if (dailyRevenue.containsKey(date)) {
                    dailyRevenue.put(date, dailyRevenue.get(date).add(order.getTotalPrice()));
                }
            }
        });

        return dailyRevenue;
    }

    private List<RevenueStatsDTO.WeeklyRevenueStats> calculateWeeklyRevenue(LocalDateTime start, LocalDateTime end) {
        List<RevenueStatsDTO.WeeklyRevenueStats> weeklyStats = new ArrayList<>();
        LocalDate current = start.toLocalDate().with(DayOfWeek.MONDAY);
        
        while (!current.isAfter(end.toLocalDate())) {
            LocalDate weekEnd = current.with(DayOfWeek.SUNDAY);
            if (weekEnd.isAfter(end.toLocalDate())) {
                weekEnd = end.toLocalDate();
            }

            LocalDateTime weekStartDt = current.atStartOfDay();
            LocalDateTime weekEndDt = weekEnd.atTime(LocalTime.MAX);

            BigDecimal revenue = calculateServiceRevenue(weekStartDt, weekEndDt)
                    .add(calculateProductRevenue(weekStartDt, weekEndDt));
            Long orderCount = countServiceOrders(weekStartDt, weekEndDt) + countProductOrders(weekStartDt, weekEndDt);

            RevenueStatsDTO.WeeklyRevenueStats stats = new RevenueStatsDTO.WeeklyRevenueStats();
            stats.setWeek(current.format(DATE_FORMATTER) + " ~ " + weekEnd.format(DATE_FORMATTER));
            stats.setRevenue(revenue);
            stats.setOrderCount(orderCount);
            weeklyStats.add(stats);

            current = weekEnd.plusDays(1);
        }

        return weeklyStats;
    }

    private List<RevenueStatsDTO.MonthlyRevenueStats> calculateMonthlyRevenue(LocalDateTime start, LocalDateTime end) {
        List<RevenueStatsDTO.MonthlyRevenueStats> monthlyStats = new ArrayList<>();
        LocalDate current = start.toLocalDate().withDayOfMonth(1);
        
        while (!current.isAfter(end.toLocalDate())) {
            LocalDate monthEnd = current.withDayOfMonth(current.lengthOfMonth());
            if (monthEnd.isAfter(end.toLocalDate())) {
                monthEnd = end.toLocalDate();
            }

            LocalDateTime monthStartDt = current.atStartOfDay();
            LocalDateTime monthEndDt = monthEnd.atTime(LocalTime.MAX);

            BigDecimal revenue = calculateServiceRevenue(monthStartDt, monthEndDt)
                    .add(calculateProductRevenue(monthStartDt, monthEndDt));
            Long orderCount = countServiceOrders(monthStartDt, monthEndDt) + countProductOrders(monthStartDt, monthEndDt);

            RevenueStatsDTO.MonthlyRevenueStats stats = new RevenueStatsDTO.MonthlyRevenueStats();
            stats.setMonth(current.format(DateTimeFormatter.ofPattern("yyyy-MM")));
            stats.setRevenue(revenue);
            stats.setOrderCount(orderCount);
            monthlyStats.add(stats);

            current = monthEnd.plusDays(1).withDayOfMonth(1);
        }

        return monthlyStats;
    }

    private Double calculateGrowthRate(LocalDate startDate, LocalDate endDate) {
        LocalDate previousPeriodStart = startDate.minusDays(startDate.toEpochDay() - endDate.toEpochDay() + 1);
        LocalDate previousPeriodEnd = startDate.minusDays(1);

        if (previousPeriodEnd.isBefore(LocalDate.of(2020, 1, 1))) {
            return 0.0;
        }

        BigDecimal currentRevenue = calculateServiceRevenue(startDate.atStartOfDay(), endDate.atTime(LocalTime.MAX))
                .add(calculateProductRevenue(startDate.atStartOfDay(), endDate.atTime(LocalTime.MAX)));
        BigDecimal previousRevenue = calculateServiceRevenue(previousPeriodStart.atStartOfDay(), previousPeriodEnd.atTime(LocalTime.MAX))
                .add(calculateProductRevenue(previousPeriodStart.atStartOfDay(), previousPeriodEnd.atTime(LocalTime.MAX)));

        if (previousRevenue.compareTo(BigDecimal.ZERO) == 0) {
            return currentRevenue.compareTo(BigDecimal.ZERO) > 0 ? 100.0 : 0.0;
        }

        return Math.round(currentRevenue.subtract(previousRevenue).doubleValue() / previousRevenue.doubleValue() * 100 * 100) / 100.0;
    }

    private Map<String, Long> calculateDailyOrders(LocalDateTime start, LocalDateTime end) {
        Map<String, Long> dailyOrders = new TreeMap<>();
        for (LocalDate date = start.toLocalDate(); !date.isAfter(end.toLocalDate()); date = date.plusDays(1)) {
            dailyOrders.put(date.format(DATE_FORMATTER), 0L);
        }

        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        appointmentMapper.selectList(serviceWrapper).forEach(order -> {
            if (order.getCreatedAt() != null) {
                String date = order.getCreatedAt().toLocalDate().format(DATE_FORMATTER);
                if (dailyOrders.containsKey(date)) {
                    dailyOrders.put(date, dailyOrders.get(date) + 1);
                }
            }
        });

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        productOrderMapper.selectList(productWrapper).forEach(order -> {
            if (order.getCreatedAt() != null) {
                String date = order.getCreatedAt().toLocalDate().format(DATE_FORMATTER);
                if (dailyOrders.containsKey(date)) {
                    dailyOrders.put(date, dailyOrders.get(date) + 1);
                }
            }
        });

        return dailyOrders;
    }

    private Map<Integer, Long> calculateHourlyDistribution(LocalDateTime start, LocalDateTime end) {
        Map<Integer, Long> hourlyDist = new TreeMap<>();
        for (int hour = 0; hour < 24; hour++) {
            hourlyDist.put(hour, 0L);
        }

        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        appointmentMapper.selectList(serviceWrapper).forEach(order -> {
            if (order.getCreatedAt() != null) {
                int hour = order.getCreatedAt().getHour();
                hourlyDist.put(hour, hourlyDist.get(hour) + 1);
            }
        });

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        productOrderMapper.selectList(productWrapper).forEach(order -> {
            if (order.getCreatedAt() != null) {
                int hour = order.getCreatedAt().getHour();
                hourlyDist.put(hour, hourlyDist.get(hour) + 1);
            }
        });

        return hourlyDist;
    }

    private Map<String, Integer> calculateNewUserTrend(LocalDate startDate, LocalDate endDate) {
        Map<String, Integer> trend = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            trend.put(date.format(DATE_FORMATTER), 0);
        }

        LambdaQueryWrapper<User> wrapper = new LambdaQueryWrapper<>();
        wrapper.ge(User::getCreatedAt, startDate.atStartOfDay())
               .le(User::getCreatedAt, endDate.atTime(LocalTime.MAX));
        userMapper.selectList(wrapper).forEach(user -> {
            if (user.getCreatedAt() != null) {
                String date = user.getCreatedAt().toLocalDate().format(DATE_FORMATTER);
                if (trend.containsKey(date)) {
                    trend.put(date, trend.get(date) + 1);
                }
            }
        });

        return trend;
    }

    private Map<String, Integer> calculateActiveUserTrend(LocalDate startDate, LocalDate endDate) {
        Map<String, Integer> trend = new TreeMap<>();
        
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.atTime(LocalTime.MAX);
            
            Set<Integer> userIds = new HashSet<>();
            
            LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
            serviceWrapper.ge(Appointment::getCreatedAt, dayStart).le(Appointment::getCreatedAt, dayEnd);
            userIds.addAll(appointmentMapper.selectList(serviceWrapper)
                    .stream().map(Appointment::getUserId).toList());

            LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
            productWrapper.ge(ProductOrder::getCreatedAt, dayStart).le(ProductOrder::getCreatedAt, dayEnd);
            userIds.addAll(productOrderMapper.selectList(productWrapper)
                    .stream().map(ProductOrder::getUserId).toList());

            trend.put(date.format(DATE_FORMATTER), userIds.size());
        }

        return trend;
    }

    private List<UserStatsDTO.UserGrowthStats> calculateUserGrowthStats(LocalDate startDate, LocalDate endDate) {
        List<UserStatsDTO.UserGrowthStats> stats = new ArrayList<>();
        
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            UserStatsDTO.UserGrowthStats growthStats = new UserStatsDTO.UserGrowthStats();
            growthStats.setDate(date.format(DATE_FORMATTER));
            
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.atTime(LocalTime.MAX);
            
            LambdaQueryWrapper<User> userWrapper = new LambdaQueryWrapper<>();
            userWrapper.ge(User::getCreatedAt, dayStart).le(User::getCreatedAt, dayEnd);
            growthStats.setNewUsers(Math.toIntExact(userMapper.selectCount(userWrapper)));
            
            Set<Integer> activeUserIds = new HashSet<>();
            LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
            serviceWrapper.ge(Appointment::getCreatedAt, dayStart).le(Appointment::getCreatedAt, dayEnd);
            activeUserIds.addAll(appointmentMapper.selectList(serviceWrapper)
                    .stream().map(Appointment::getUserId).toList());
            
            LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
            productWrapper.ge(ProductOrder::getCreatedAt, dayStart).le(ProductOrder::getCreatedAt, dayEnd);
            activeUserIds.addAll(productOrderMapper.selectList(productWrapper)
                    .stream().map(ProductOrder::getUserId).toList());
            
            growthStats.setActiveUsers(activeUserIds.size());
            growthStats.setRetentionRate(calculateDailyRetentionRate(date));
            
            stats.add(growthStats);
        }

        return stats;
    }

    private Double calculateRetentionRate(LocalDate startDate, LocalDate endDate, int days) {
        if (days == 1) {
            return calculateDailyRetentionRate(endDate.minusDays(1));
        } else if (days == 7) {
            return calculateWeeklyRetentionRate(endDate.minusWeeks(1));
        } else if (days == 30) {
            return calculateMonthlyRetentionRate(endDate.minusMonths(1));
        }
        return 0.0;
    }

    private Double calculateDailyRetentionRate(LocalDate baseDate) {
        LocalDateTime baseStart = baseDate.atStartOfDay();
        LocalDateTime baseEnd = baseDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<User> baseUserWrapper = new LambdaQueryWrapper<>();
        baseUserWrapper.ge(User::getCreatedAt, baseStart).le(User::getCreatedAt, baseEnd);
        List<Integer> baseUserIds = userMapper.selectList(baseUserWrapper)
                .stream().map(User::getId).toList();

        if (baseUserIds.isEmpty()) {
            return 0.0;
        }

        LocalDate nextDay = baseDate.plusDays(1);
        LocalDateTime nextStart = nextDay.atStartOfDay();
        LocalDateTime nextEnd = nextDay.atTime(LocalTime.MAX);

        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, nextStart).le(Appointment::getCreatedAt, nextEnd)
                     .in(Appointment::getUserId, baseUserIds);
        long retainedUsers = appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getUserId).distinct().count();

        return (double) Math.round(retainedUsers * 100.0 / baseUserIds.size());
    }

    private Double calculateWeeklyRetentionRate(LocalDate baseDate) {
        LocalDateTime baseStart = baseDate.atStartOfDay();
        LocalDateTime baseEnd = baseDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<User> baseUserWrapper = new LambdaQueryWrapper<>();
        baseUserWrapper.ge(User::getCreatedAt, baseStart).le(User::getCreatedAt, baseEnd);
        List<Integer> baseUserIds = userMapper.selectList(baseUserWrapper)
                .stream().map(User::getId).toList();

        if (baseUserIds.isEmpty()) {
            return 0.0;
        }

        LocalDate nextWeek = baseDate.plusWeeks(1);
        LocalDateTime nextStart = nextWeek.atStartOfDay();
        LocalDateTime nextEnd = nextWeek.plusDays(6).atTime(LocalTime.MAX);

        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, nextStart).le(Appointment::getCreatedAt, nextEnd)
                     .in(Appointment::getUserId, baseUserIds);
        long retainedUsers = appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getUserId).distinct().count();

        return (double) Math.round(retainedUsers * 100.0 / baseUserIds.size());
    }

    private Double calculateMonthlyRetentionRate(LocalDate baseDate) {
        LocalDateTime baseStart = baseDate.atStartOfDay();
        LocalDateTime baseEnd = baseDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<User> baseUserWrapper = new LambdaQueryWrapper<>();
        baseUserWrapper.ge(User::getCreatedAt, baseStart).le(User::getCreatedAt, baseEnd);
        List<Integer> baseUserIds = userMapper.selectList(baseUserWrapper)
                .stream().map(User::getId).toList();

        if (baseUserIds.isEmpty()) {
            return 0.0;
        }

        LocalDate nextMonth = baseDate.plusMonths(1);
        LocalDateTime nextStart = nextMonth.atStartOfDay();
        LocalDateTime nextEnd = nextMonth.plusMonths(1).minusDays(1).atTime(LocalTime.MAX);

        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, nextStart).le(Appointment::getCreatedAt, nextEnd)
                     .in(Appointment::getUserId, baseUserIds);
        long retainedUsers = appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getUserId).distinct().count();

        return (double) Math.round(retainedUsers * 100.0 / baseUserIds.size());
    }

    private Integer countActiveShops() {
        LocalDateTime weekAgo = LocalDateTime.now().minusWeeks(1);
        
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, weekAgo)
                     .eq(Appointment::getStatus, "completed");
        List<Integer> serviceMerchantIds = appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getMerchantId).distinct().toList();

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, weekAgo)
                     .eq(ProductOrder::getStatus, "completed");
        List<Integer> productMerchantIds = productOrderMapper.selectList(productWrapper)
                .stream().map(ProductOrder::getMerchantId).distinct().toList();

        Set<Integer> allMerchantIds = new HashSet<>();
        allMerchantIds.addAll(serviceMerchantIds);
        allMerchantIds.addAll(productMerchantIds);

        return allMerchantIds.size();
    }

    private Map<String, Integer> calculateRegionDistribution() {
        Map<String, Integer> regionDist = new HashMap<>();
        List<Merchant> merchants = merchantMapper.selectList(null);
        
        merchants.forEach(merchant -> {
            if (merchant.getAddress() != null) {
                String region = merchant.getAddress().split(" ")[0];
                regionDist.put(region, regionDist.getOrDefault(region, 0) + 1);
            }
        });

        return regionDist;
    }

    private List<ShopStatsDTO.ShopGrowthStats> calculateShopGrowthStats(LocalDate startDate, LocalDate endDate) {
        List<ShopStatsDTO.ShopGrowthStats> stats = new ArrayList<>();
        
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            ShopStatsDTO.ShopGrowthStats growthStats = new ShopStatsDTO.ShopGrowthStats();
            growthStats.setDate(date.format(DATE_FORMATTER));
            
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.atTime(LocalTime.MAX);
            
            LambdaQueryWrapper<Merchant> newWrapper = new LambdaQueryWrapper<>();
            newWrapper.ge(Merchant::getCreatedAt, dayStart).le(Merchant::getCreatedAt, dayEnd);
            growthStats.setNewShops(Math.toIntExact(merchantMapper.selectCount(newWrapper)));

            LambdaQueryWrapper<Merchant> approvedWrapper = new LambdaQueryWrapper<>();
            approvedWrapper.eq(Merchant::getStatus, "approved")
                          .le(Merchant::getCreatedAt, dayEnd);
            growthStats.setApprovedShops(Math.toIntExact(merchantMapper.selectCount(approvedWrapper)));
            
            stats.add(growthStats);
        }

        return stats;
    }

    private ShopStatsDTO.ShopRatingStats calculateShopRatingStats() {
        ShopStatsDTO.ShopRatingStats stats = new ShopStatsDTO.ShopRatingStats();
        
        Double avgRating = reviewMapper.getAverageRating();
        stats.setAverageRating(avgRating != null ? Math.round(avgRating * 10) / 10.0 : 0.0);

        Map<Integer, Integer> ratingDist = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
            ratingDist.put(i, 0);
        }

        List<Review> reviews = reviewMapper.selectList(null);
        reviews.forEach(review -> {
            if (review.getRating() != null) {
                int rating = review.getRating();
                ratingDist.put(rating, ratingDist.getOrDefault(rating, 0) + 1);
            }
        });

        stats.setRatingDistribution(ratingDist);
        return stats;
    }

    private Integer countLowStockProducts() {
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.le(Product::getStock, 10);
        return Math.toIntExact(productMapper.selectCount(wrapper));
    }

    private Map<String, Integer> calculateCategoryDistribution() {
        Map<String, Integer> categoryDist = new HashMap<>();
        List<Product> products = productMapper.selectList(null);
        
        products.forEach(product -> {
            String category = product.getCategoryId() != null ? 
                    "Category-" + product.getCategoryId() : "未分类";
            categoryDist.put(category, categoryDist.getOrDefault(category, 0) + 1);
        });

        return categoryDist;
    }

    private Map<String, Integer> calculatePriceRangeDistribution() {
        Map<String, Integer> priceRangeDist = new HashMap<>();
        priceRangeDist.put("0-50", 0);
        priceRangeDist.put("50-100", 0);
        priceRangeDist.put("100-200", 0);
        priceRangeDist.put("200-500", 0);
        priceRangeDist.put("500+", 0);

        List<Product> products = productMapper.selectList(null);
        products.forEach(product -> {
            if (product.getPrice() != null) {
                BigDecimal price = product.getPrice();
                if (price.compareTo(BigDecimal.valueOf(50)) < 0) {
                    priceRangeDist.put("0-50", priceRangeDist.get("0-50") + 1);
                } else if (price.compareTo(BigDecimal.valueOf(100)) < 0) {
                    priceRangeDist.put("50-100", priceRangeDist.get("50-100") + 1);
                } else if (price.compareTo(BigDecimal.valueOf(200)) < 0) {
                    priceRangeDist.put("100-200", priceRangeDist.get("100-200") + 1);
                } else if (price.compareTo(BigDecimal.valueOf(500)) < 0) {
                    priceRangeDist.put("200-500", priceRangeDist.get("200-500") + 1);
                } else {
                    priceRangeDist.put("500+", priceRangeDist.get("500+") + 1);
                }
            }
        });

        return priceRangeDist;
    }

    private List<ProductStatsDTO.ProductRanking> getTopSalesProducts(int limit) {
        List<ProductStatsDTO.ProductRanking> rankings = new ArrayList<>();
        
        LambdaQueryWrapper<ProductOrderItem> itemWrapper = new LambdaQueryWrapper<>();
        List<ProductOrderItem> orderItems = new ArrayList<>();
        try {
            orderItems = productOrderItemMapper.selectList(itemWrapper);
        } catch (Exception e) {
            log.warn("查询订单项失败", e);
        }

        if (orderItems.isEmpty()) {
            return rankings;
        }

        Map<Integer, Integer> productSales = new HashMap<>();
        orderItems.forEach(item -> {
            if (item.getProductId() != null && item.getQuantity() != null) {
                productSales.put(item.getProductId(), 
                        productSales.getOrDefault(item.getProductId(), 0) + item.getQuantity());
            }
        });

        productSales.entrySet().stream()
                .sorted(Map.Entry.<Integer, Integer>comparingByValue().reversed())
                .limit(limit)
                .forEach(entry -> {
                    ProductStatsDTO.ProductRanking ranking = new ProductStatsDTO.ProductRanking();
                    ranking.setProductId(entry.getKey());
                    ranking.setSales(entry.getValue());
                    
                    Product product = productMapper.selectById(entry.getKey());
                    if (product != null) {
                        ranking.setProductName(product.getName());
                        ranking.setMerchantId(product.getMerchantId());
                        
                        Merchant merchant = merchantMapper.selectById(product.getMerchantId());
                        if (merchant != null) {
                            ranking.setMerchantName(merchant.getName());
                        }
                    }
                    
                    rankings.add(ranking);
                });

        return rankings;
    }

    private List<ProductStatsDTO.ProductRanking> getTopRevenueProducts(int limit) {
        List<ProductStatsDTO.ProductRanking> rankings = new ArrayList<>();
        
        LambdaQueryWrapper<ProductOrderItem> itemWrapper = new LambdaQueryWrapper<>();
        List<ProductOrderItem> orderItems = new ArrayList<>();
        try {
            orderItems = productOrderItemMapper.selectList(itemWrapper);
        } catch (Exception e) {
            log.warn("查询订单项失败", e);
        }

        if (orderItems.isEmpty()) {
            return rankings;
        }

        Map<Integer, BigDecimal> productRevenue = new HashMap<>();
        orderItems.forEach(item -> {
            if (item.getProductId() != null && item.getPrice() != null && item.getQuantity() != null) {
                BigDecimal revenue = item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
                productRevenue.put(item.getProductId(), 
                        productRevenue.getOrDefault(item.getProductId(), BigDecimal.ZERO).add(revenue));
            }
        });

        productRevenue.entrySet().stream()
                .sorted(Map.Entry.<Integer, BigDecimal>comparingByValue().reversed())
                .limit(limit)
                .forEach(entry -> {
                    ProductStatsDTO.ProductRanking ranking = new ProductStatsDTO.ProductRanking();
                    ranking.setProductId(entry.getKey());
                    ranking.setRevenue(entry.getValue());
                    
                    Product product = productMapper.selectById(entry.getKey());
                    if (product != null) {
                        ranking.setProductName(product.getName());
                        ranking.setMerchantId(product.getMerchantId());
                        
                        Merchant merchant = merchantMapper.selectById(product.getMerchantId());
                        if (merchant != null) {
                            ranking.setMerchantName(merchant.getName());
                        }
                    }
                    
                    rankings.add(ranking);
                });

        return rankings;
    }

    private List<ProductStatsDTO.ProductGrowthStats> calculateProductGrowthStats(LocalDate startDate, LocalDate endDate) {
        List<ProductStatsDTO.ProductGrowthStats> stats = new ArrayList<>();
        
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            ProductStatsDTO.ProductGrowthStats growthStats = new ProductStatsDTO.ProductGrowthStats();
            growthStats.setDate(date.format(DATE_FORMATTER));
            
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.atTime(LocalTime.MAX);
            
            LambdaQueryWrapper<Product> newWrapper = new LambdaQueryWrapper<>();
            newWrapper.ge(Product::getCreatedAt, dayStart).le(Product::getCreatedAt, dayEnd);
            growthStats.setNewProducts(Math.toIntExact(productMapper.selectCount(newWrapper)));

            LambdaQueryWrapper<Product> onSaleWrapper = new LambdaQueryWrapper<>();
            onSaleWrapper.eq(Product::getStatus, "on_sale")
                        .le(Product::getCreatedAt, dayEnd);
            growthStats.setOnSaleProducts(Math.toIntExact(productMapper.selectCount(onSaleWrapper)));
            
            stats.add(growthStats);
        }

        return stats;
    }

    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;
}
