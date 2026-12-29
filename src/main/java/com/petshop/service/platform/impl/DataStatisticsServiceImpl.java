package com.petshop.service.platform.impl;

import com.petshop.dto.platform.*;
import com.petshop.service.platform.DataStatisticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.IsoFields;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class DataStatisticsServiceImpl implements DataStatisticsService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public DataOverviewDTO getOverview() {
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);
        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime tomorrowStart = today.plusDays(1).atStartOfDay();
        LocalDateTime monthStartTime = monthStart.atStartOfDay();
        LocalDateTime monthEnd = today.plusDays(1).atStartOfDay();
        LocalDateTime weekAgo = today.minusDays(6).atStartOfDay();

        DataOverviewDTO dto = new DataOverviewDTO();
        dto.setTotalUsers(count("SELECT COUNT(*) FROM `user`"));
        dto.setTodayNewUsers((int) count("SELECT COUNT(*) FROM `user` WHERE created_at >= ?", todayStart));
        dto.setTotalMerchants(count("SELECT COUNT(*) FROM merchant"));
        dto.setPendingMerchants((int) count("SELECT COUNT(*) FROM merchant WHERE status = 'pending'"));

        long productOrdersToday = count("SELECT COUNT(*) FROM product_order WHERE created_at >= ? AND created_at < ?",
                todayStart, tomorrowStart);
        long serviceOrdersToday = count("SELECT COUNT(*) FROM appointment WHERE created_at >= ? AND created_at < ?",
                todayStart, tomorrowStart);
        dto.setTodayProductOrders((int) productOrdersToday);
        dto.setTodayServiceOrders((int) serviceOrdersToday);
        dto.setTodayOrders((int) (productOrdersToday + serviceOrdersToday));

        BigDecimal productRevenue = decimal("SELECT COALESCE(SUM(total_price), 0) FROM product_order " +
                "WHERE status IN ('paid','shipped','completed') AND created_at >= ? AND created_at < ?",
                monthStartTime, monthEnd);
        BigDecimal serviceRevenue = decimal("SELECT COALESCE(SUM(total_price), 0) FROM appointment " +
                "WHERE status = 'completed' AND created_at >= ? AND created_at < ?",
                monthStartTime, monthEnd);
        dto.setMonthProductRevenue(productRevenue);
        dto.setMonthServiceRevenue(serviceRevenue);
        dto.setMonthRevenue(productRevenue.add(serviceRevenue));

        dto.setTotalOrders(count("SELECT COUNT(*) FROM product_order") + count("SELECT COUNT(*) FROM appointment"));
        long totalReviews = count("SELECT COUNT(*) FROM product_review") + count("SELECT COUNT(*) FROM review");
        dto.setTotalReviews(totalReviews);
        BigDecimal avgRating = decimal("SELECT COALESCE(AVG(rating), 0) FROM product_review");
        dto.setAverageRating(avgRating.setScale(2, RoundingMode.HALF_UP).doubleValue());
        dto.setActiveMerchants((int) count("SELECT COUNT(DISTINCT merchant_id) FROM product_order WHERE created_at >= ?", weekAgo));
        dto.setActiveUsers((int) count("SELECT COUNT(DISTINCT user_id) FROM product_order WHERE created_at >= ?", weekAgo));
        return dto;
    }

    @Override
    public RevenueStatsDTO getRevenueStats(LocalDate startDate, LocalDate endDate) {
        LocalDate[] range = normalizeRange(startDate, endDate);
        LocalDateTime start = range[0].atStartOfDay();
        LocalDateTime end = range[1].plusDays(1).atStartOfDay();

        BigDecimal productRevenue = decimal("SELECT COALESCE(SUM(total_price), 0) FROM product_order " +
                "WHERE status IN ('paid','shipped','completed') AND created_at >= ? AND created_at < ?", start, end);
        long productCount = count("SELECT COUNT(*) FROM product_order " +
                "WHERE status IN ('paid','shipped','completed') AND created_at >= ? AND created_at < ?", start, end);
        BigDecimal serviceRevenue = decimal("SELECT COALESCE(SUM(total_price), 0) FROM appointment " +
                "WHERE status = 'completed' AND created_at >= ? AND created_at < ?", start, end);
        long serviceCount = count("SELECT COUNT(*) FROM appointment " +
                "WHERE status = 'completed' AND created_at >= ? AND created_at < ?", start, end);

        BigDecimal totalRevenue = productRevenue.add(serviceRevenue);
        long totalOrders = productCount + serviceCount;
        RevenueStatsDTO dto = new RevenueStatsDTO();
        dto.setProductRevenue(productRevenue);
        dto.setServiceRevenue(serviceRevenue);
        dto.setTotalRevenue(totalRevenue);
        dto.setProductOrderCount(productCount);
        dto.setServiceOrderCount(serviceCount);
        dto.setTotalOrders(totalOrders);
        dto.setAverageOrderValue(totalOrders == 0 ? BigDecimal.ZERO
                : totalRevenue.divide(BigDecimal.valueOf(totalOrders), 2, RoundingMode.HALF_UP));

        // 环比：上一个等长周期
        long days = java.time.temporal.ChronoUnit.DAYS.between(range[0], range[1]) + 1;
        LocalDateTime prevStart = range[0].minusDays(days).atStartOfDay();
        BigDecimal prevProduct = decimal("SELECT COALESCE(SUM(total_price), 0) FROM product_order " +
                "WHERE status IN ('paid','shipped','completed') AND created_at >= ? AND created_at < ?", prevStart, start);
        BigDecimal prevService = decimal("SELECT COALESCE(SUM(total_price), 0) FROM appointment " +
                "WHERE status = 'completed' AND created_at >= ? AND created_at < ?", prevStart, start);
        BigDecimal prevTotal = prevProduct.add(prevService);
        dto.setGrowthRate(prevTotal.compareTo(BigDecimal.ZERO) == 0 ? 0.0
                : totalRevenue.subtract(prevTotal).multiply(BigDecimal.valueOf(100))
                .divide(prevTotal, 2, RoundingMode.HALF_UP).doubleValue());

        Map<String, BigDecimal> dailyRevenue = new LinkedHashMap<>();
        Map<String, Long> dailyCounts = new HashMap<>();
        for (LocalDate d = range[0]; !d.isAfter(range[1]); d = d.plusDays(1)) {
            LocalDateTime ds = d.atStartOfDay();
            LocalDateTime de = d.plusDays(1).atStartOfDay();
            BigDecimal pr = decimal("SELECT COALESCE(SUM(total_price), 0) FROM product_order " +
                    "WHERE status IN ('paid','shipped','completed') AND created_at >= ? AND created_at < ?", ds, de);
            BigDecimal sr = decimal("SELECT COALESCE(SUM(total_price), 0) FROM appointment " +
                    "WHERE status = 'completed' AND created_at >= ? AND created_at < ?", ds, de);
            long pc = count("SELECT COUNT(*) FROM product_order " +
                    "WHERE status IN ('paid','shipped','completed') AND created_at >= ? AND created_at < ?", ds, de);
            long sc = count("SELECT COUNT(*) FROM appointment " +
                    "WHERE status = 'completed' AND created_at >= ? AND created_at < ?", ds, de);
            dailyRevenue.put(d.format(DATE_FMT), pr.add(sr));
            dailyCounts.put(d.format(DATE_FMT), pc + sc);
        }
        dto.setDailyRevenue(dailyRevenue);
        dto.setWeeklyStats(buildWeekly(dailyRevenue, dailyCounts));
        dto.setMonthlyStats(buildMonthly(dailyRevenue, dailyCounts));

        RevenueStatsDTO.RevenueComposition composition = new RevenueStatsDTO.RevenueComposition();
        if (totalRevenue.compareTo(BigDecimal.ZERO) > 0) {
            composition.setProductPercentage(productRevenue.multiply(BigDecimal.valueOf(100))
                    .divide(totalRevenue, 2, RoundingMode.HALF_UP).doubleValue());
            composition.setServicePercentage(serviceRevenue.multiply(BigDecimal.valueOf(100))
                    .divide(totalRevenue, 2, RoundingMode.HALF_UP).doubleValue());
        } else {
            composition.setProductPercentage(0.0);
            composition.setServicePercentage(0.0);
        }
        dto.setComposition(composition);
        return dto;
    }

    @Override
    public OrderStatsDTO getOrderStats(LocalDate startDate, LocalDate endDate) {
        LocalDate[] range = normalizeRange(startDate, endDate);
        LocalDateTime start = range[0].atStartOfDay();
        LocalDateTime end = range[1].plusDays(1).atStartOfDay();

        Map<String, Long> productStatus = statusCounts("product_order", start, end);
        Map<String, Long> serviceStatus = statusCounts("appointment", start, end);
        Map<String, Long> statusDistribution = new LinkedHashMap<>();
        productStatus.forEach((k, v) -> statusDistribution.merge(k, v, Long::sum));
        serviceStatus.forEach((k, v) -> statusDistribution.merge(k, v, Long::sum));

        long productCount = productStatus.values().stream().mapToLong(Long::longValue).sum();
        long serviceCount = serviceStatus.values().stream().mapToLong(Long::longValue).sum();
        long total = productCount + serviceCount;
        long pending = value(productStatus, "pending") + value(serviceStatus, "pending");
        long completed = value(productStatus, "completed") + value(serviceStatus, "completed");
        long cancelled = value(productStatus, "cancelled") + value(serviceStatus, "cancelled");

        OrderStatsDTO dto = new OrderStatsDTO();
        dto.setTotalOrders(total);
        dto.setProductOrderCount(productCount);
        dto.setServiceOrderCount(serviceCount);
        dto.setPendingOrders(pending);
        dto.setCompletedOrders(completed);
        dto.setCancelledOrders(cancelled);
        dto.setCompletionRate(total == 0 ? 0.0 : round(completed * 100.0 / total));
        dto.setCancellationRate(total == 0 ? 0.0 : round(cancelled * 100.0 / total));
        dto.setStatusDistribution(statusDistribution);
        Map<String, Long> typeDistribution = new LinkedHashMap<>();
        typeDistribution.put("PRODUCT", productCount);
        typeDistribution.put("SERVICE", serviceCount);
        dto.setTypeDistribution(typeDistribution);

        Map<String, Long> dailyOrders = new LinkedHashMap<>();
        for (LocalDate d = range[0]; !d.isAfter(range[1]); d = d.plusDays(1)) {
            LocalDateTime ds = d.atStartOfDay();
            LocalDateTime de = d.plusDays(1).atStartOfDay();
            long c = count("SELECT COUNT(*) FROM product_order WHERE created_at >= ? AND created_at < ?", ds, de)
                    + count("SELECT COUNT(*) FROM appointment WHERE created_at >= ? AND created_at < ?", ds, de);
            dailyOrders.put(d.format(DATE_FMT), c);
        }
        dto.setDailyOrders(dailyOrders);
        Map<Integer, Long> hourly = new HashMap<>();
        jdbcTemplate.query("SELECT HOUR(created_at) h, COUNT(*) c FROM product_order " +
                        "WHERE created_at >= ? AND created_at < ? GROUP BY HOUR(created_at)",
                rs -> { hourly.merge(rs.getInt("h"), rs.getLong("c"), Long::sum); }, start, end);
        jdbcTemplate.query("SELECT HOUR(created_at) h, COUNT(*) c FROM appointment " +
                        "WHERE created_at >= ? AND created_at < ? GROUP BY HOUR(created_at)",
                rs -> { hourly.merge(rs.getInt("h"), rs.getLong("c"), Long::sum); }, start, end);
        dto.setHourlyDistribution(hourly);
        return dto;
    }

    @Override
    public UserStatsDTO getUserStats(LocalDate startDate, LocalDate endDate) {
        LocalDate[] range = normalizeRange(startDate, endDate);
        LocalDate today = LocalDate.now();
        LocalDateTime now = LocalDateTime.now();
        UserStatsDTO dto = new UserStatsDTO();
        dto.setTotalUsers(count("SELECT COUNT(*) FROM `user`"));
        dto.setTodayNewUsers((int) count("SELECT COUNT(*) FROM `user` WHERE created_at >= ?", today.atStartOfDay()));
        dto.setWeekNewUsers((int) count("SELECT COUNT(*) FROM `user` WHERE created_at >= ?", today.minusDays(6).atStartOfDay()));
        dto.setMonthNewUsers((int) count("SELECT COUNT(*) FROM `user` WHERE created_at >= ?", today.withDayOfMonth(1).atStartOfDay()));
        int active7 = (int) count("SELECT COUNT(DISTINCT user_id) FROM product_order WHERE created_at >= ?",
                today.minusDays(6).atStartOfDay());
        int active30 = (int) count("SELECT COUNT(DISTINCT user_id) FROM product_order WHERE created_at >= ?",
                today.minusDays(29).atStartOfDay());
        dto.setActiveUsers(active7);
        dto.setMonthlyActiveUsers(active30);
        long total = dto.getTotalUsers() == null ? 0 : dto.getTotalUsers();
        dto.setRetentionRate(total == 0 ? 0.0 : round(active30 * 100.0 / total));
        dto.setDailyRetentionRate(total == 0 ? 0.0 : round(active7 * 100.0 / total));
        dto.setWeeklyRetentionRate(total == 0 ? 0.0 : round(active7 * 100.0 / total));
        dto.setMonthlyRetentionRate(dto.getRetentionRate());

        Map<String, Integer> newTrend = new LinkedHashMap<>();
        Map<String, Integer> activeTrend = new LinkedHashMap<>();
        List<UserStatsDTO.UserGrowthStats> growth = new ArrayList<>();
        for (LocalDate d = range[0]; !d.isAfter(range[1]); d = d.plusDays(1)) {
            LocalDateTime ds = d.atStartOfDay();
            LocalDateTime de = d.plusDays(1).atStartOfDay();
            int newUsers = (int) count("SELECT COUNT(*) FROM `user` WHERE created_at >= ? AND created_at < ?", ds, de);
            int activeUsers = (int) count("SELECT COUNT(DISTINCT user_id) FROM product_order WHERE created_at >= ? AND created_at < ?", ds, de);
            String key = d.format(DATE_FMT);
            newTrend.put(key, newUsers);
            activeTrend.put(key, activeUsers);
            UserStatsDTO.UserGrowthStats g = new UserStatsDTO.UserGrowthStats();
            g.setDate(key);
            g.setNewUsers(newUsers);
            g.setActiveUsers(activeUsers);
            g.setRetentionRate(total == 0 ? 0.0 : round(activeUsers * 100.0 / total));
            growth.add(g);
        }
        dto.setNewUserTrend(newTrend);
        dto.setActiveUserTrend(activeTrend);
        dto.setGrowthStats(growth);
        return dto;
    }

    @Override
    public ShopStatsDTO getShopStats(LocalDate startDate, LocalDate endDate) {
        LocalDate[] range = normalizeRange(startDate, endDate);
        LocalDate today = LocalDate.now();
        ShopStatsDTO dto = new ShopStatsDTO();
        long total = count("SELECT COUNT(*) FROM merchant");
        dto.setTotalShops(total);
        dto.setApprovedShops((int) count("SELECT COUNT(*) FROM merchant WHERE status = 'approved'"));
        dto.setPendingShops((int) count("SELECT COUNT(*) FROM merchant WHERE status = 'pending'"));
        dto.setRejectedShops((int) count("SELECT COUNT(*) FROM merchant WHERE status = 'rejected'"));
        dto.setTodayNewShops((int) count("SELECT COUNT(*) FROM merchant WHERE created_at >= ?", today.atStartOfDay()));
        dto.setWeekNewShops((int) count("SELECT COUNT(*) FROM merchant WHERE created_at >= ?", today.minusDays(6).atStartOfDay()));
        dto.setMonthNewShops((int) count("SELECT COUNT(*) FROM merchant WHERE created_at >= ?", today.withDayOfMonth(1).atStartOfDay()));
        dto.setActiveShops((int) count("SELECT COUNT(DISTINCT merchant_id) FROM product_order WHERE created_at >= ?",
                today.minusDays(6).atStartOfDay()));

        Map<String, Integer> statusDist = new LinkedHashMap<>();
        jdbcTemplate.query("SELECT status, COUNT(*) c FROM merchant GROUP BY status",
                rs -> { statusDist.put(rs.getString("status"), rs.getInt("c")); });
        dto.setStatusDistribution(statusDist);

        Map<String, Integer> regionDist = new LinkedHashMap<>();
        jdbcTemplate.query("SELECT COALESCE(SUBSTRING(address, 1, 2), '未知') region, COUNT(*) c FROM merchant GROUP BY region",
                rs -> { regionDist.put(rs.getString("region"), rs.getInt("c")); });
        dto.setRegionDistribution(regionDist);

        List<ShopStatsDTO.ShopGrowthStats> growth = new ArrayList<>();
        for (LocalDate d = range[0]; !d.isAfter(range[1]); d = d.plusDays(1)) {
            LocalDateTime ds = d.atStartOfDay();
            LocalDateTime de = d.plusDays(1).atStartOfDay();
            ShopStatsDTO.ShopGrowthStats g = new ShopStatsDTO.ShopGrowthStats();
            g.setDate(d.format(DATE_FMT));
            g.setNewShops((int) count("SELECT COUNT(*) FROM merchant WHERE created_at >= ? AND created_at < ?", ds, de));
            g.setApprovedShops((int) count("SELECT COUNT(*) FROM merchant WHERE status = 'approved' AND created_at >= ? AND created_at < ?", ds, de));
            growth.add(g);
        }
        dto.setGrowthStats(growth);

        ShopStatsDTO.ShopRatingStats ratingStats = new ShopStatsDTO.ShopRatingStats();
        ratingStats.setAverageRating(decimal("SELECT COALESCE(AVG(rating), 0) FROM merchant")
                .setScale(2, RoundingMode.HALF_UP).doubleValue());
        Map<Integer, Integer> ratingDist = new LinkedHashMap<>();
        jdbcTemplate.query("SELECT FLOOR(COALESCE(rating, 0)) r, COUNT(*) c FROM merchant GROUP BY FLOOR(COALESCE(rating, 0))",
                rs -> { ratingDist.put(rs.getInt("r"), rs.getInt("c")); });
        ratingStats.setRatingDistribution(ratingDist);
        dto.setRatingStats(ratingStats);
        return dto;
    }

    @Override
    public ProductStatsDTO getProductStats(LocalDate startDate, LocalDate endDate) {
        LocalDate[] range = normalizeRange(startDate, endDate);
        LocalDate today = LocalDate.now();
        ProductStatsDTO dto = new ProductStatsDTO();
        long total = count("SELECT COUNT(*) FROM product");
        dto.setTotalProducts(total);
        int onSale = (int) count("SELECT COUNT(*) FROM product WHERE status = 'enabled'");
        dto.setOnSaleProducts(onSale);
        dto.setOffSaleProducts((int) (total - onSale));
        dto.setLowStockProducts((int) count("SELECT COUNT(*) FROM product WHERE stock <= COALESCE(low_stock_threshold, 10)"));
        dto.setTodayNewProducts((int) count("SELECT COUNT(*) FROM product WHERE created_at >= ?", today.atStartOfDay()));
        dto.setWeekNewProducts((int) count("SELECT COUNT(*) FROM product WHERE created_at >= ?", today.minusDays(6).atStartOfDay()));
        dto.setMonthNewProducts((int) count("SELECT COUNT(*) FROM product WHERE created_at >= ?", today.withDayOfMonth(1).atStartOfDay()));

        Map<String, Integer> categoryDist = new LinkedHashMap<>();
        jdbcTemplate.query("SELECT COALESCE(category, '未分类') category, COUNT(*) c FROM product GROUP BY category",
                rs -> { categoryDist.put(rs.getString("category"), rs.getInt("c")); });
        dto.setCategoryDistribution(categoryDist);

        Map<String, Integer> priceDist = new LinkedHashMap<>();
        priceDist.put("0-50", (int) count("SELECT COUNT(*) FROM product WHERE price < 50"));
        priceDist.put("50-100", (int) count("SELECT COUNT(*) FROM product WHERE price >= 50 AND price < 100"));
        priceDist.put("100-500", (int) count("SELECT COUNT(*) FROM product WHERE price >= 100 AND price < 500"));
        priceDist.put("500+", (int) count("SELECT COUNT(*) FROM product WHERE price >= 500"));
        dto.setPriceRangeDistribution(priceDist);

        List<ProductStatsDTO.ProductRanking> topSales = jdbcTemplate.query(
                "SELECT p.id, p.name, p.merchant_id, m.name merchant_name, COALESCE(SUM(poi.quantity),0) sales, " +
                        "COALESCE(SUM(poi.quantity * poi.price),0) revenue FROM product_order_item poi " +
                        "JOIN product p ON poi.product_id = p.id LEFT JOIN merchant m ON p.merchant_id = m.id " +
                        "GROUP BY p.id, p.name, p.merchant_id, m.name ORDER BY sales DESC LIMIT 5",
                (rs, i) -> {
                    ProductStatsDTO.ProductRanking r = new ProductStatsDTO.ProductRanking();
                    r.setProductId(rs.getInt("id"));
                    r.setProductName(rs.getString("name"));
                    r.setMerchantId(rs.getInt("merchant_id"));
                    r.setMerchantName(rs.getString("merchant_name"));
                    r.setSales(rs.getInt("sales"));
                    r.setRevenue(rs.getBigDecimal("revenue"));
                    return r;
                });
        dto.setTopSalesProducts(topSales);
        List<ProductStatsDTO.ProductRanking> topRevenue = new ArrayList<>(topSales);
        topRevenue.sort((a, b) -> b.getRevenue().compareTo(a.getRevenue()));
        dto.setTopRevenueProducts(topRevenue);

        List<ProductStatsDTO.ProductGrowthStats> growth = new ArrayList<>();
        for (LocalDate d = range[0]; !d.isAfter(range[1]); d = d.plusDays(1)) {
            LocalDateTime ds = d.atStartOfDay();
            LocalDateTime de = d.plusDays(1).atStartOfDay();
            ProductStatsDTO.ProductGrowthStats g = new ProductStatsDTO.ProductGrowthStats();
            g.setDate(d.format(DATE_FMT));
            g.setNewProducts((int) count("SELECT COUNT(*) FROM product WHERE created_at >= ? AND created_at < ?", ds, de));
            g.setOnSaleProducts((int) count("SELECT COUNT(*) FROM product WHERE status = 'enabled'"));
            growth.add(g);
        }
        dto.setGrowthStats(growth);
        return dto;
    }

    @Override
    public CompletableFuture<DataOverviewDTO> getOverviewAsync() {
        return CompletableFuture.supplyAsync(this::getOverview);
    }

    @Override
    public CompletableFuture<RevenueStatsDTO> getRevenueStatsAsync(LocalDate startDate, LocalDate endDate) {
        return CompletableFuture.supplyAsync(() -> getRevenueStats(startDate, endDate));
    }

    @Override
    public CompletableFuture<OrderStatsDTO> getOrderStatsAsync(LocalDate startDate, LocalDate endDate) {
        return CompletableFuture.supplyAsync(() -> getOrderStats(startDate, endDate));
    }

    @Override
    public void clearCache() {
        // 目前无内存缓存，保留接口语义
    }

    // ==================== 内部辅助方法 ====================

    private LocalDate[] normalizeRange(LocalDate startDate, LocalDate endDate) {
        LocalDate end = endDate == null ? LocalDate.now() : endDate;
        LocalDate start = startDate == null ? end.minusDays(29) : startDate;
        if (start.isAfter(end)) {
            LocalDate tmp = start;
            start = end;
            end = tmp;
        }
        return new LocalDate[]{start, end};
    }

    private long count(String sql, Object... args) {
        Long n = jdbcTemplate.queryForObject(sql, Long.class, args);
        return n == null ? 0L : n;
    }

    private BigDecimal decimal(String sql, Object... args) {
        BigDecimal v = jdbcTemplate.queryForObject(sql, BigDecimal.class, args);
        return v == null ? BigDecimal.ZERO : v;
    }

    private Map<String, Long> statusCounts(String table, LocalDateTime start, LocalDateTime end) {
        Map<String, Long> map = new LinkedHashMap<>();
        jdbcTemplate.query("SELECT COALESCE(status, 'unknown') st, COUNT(*) c FROM " + table +
                        " WHERE created_at >= ? AND created_at < ? GROUP BY status",
                rs -> { map.put(rs.getString("st"), rs.getLong("c")); }, start, end);
        return map;
    }

    private long value(Map<String, Long> map, String key) {
        return map.getOrDefault(key, 0L);
    }

    private double round(double v) {
        return BigDecimal.valueOf(v).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    private List<RevenueStatsDTO.WeeklyRevenueStats> buildWeekly(Map<String, BigDecimal> dailyRevenue,
                                                                Map<String, Long> dailyCounts) {
        Map<String, BigDecimal> amounts = new LinkedHashMap<>();
        Map<String, Long> counts = new HashMap<>();
        for (Map.Entry<String, BigDecimal> e : dailyRevenue.entrySet()) {
            LocalDate d = LocalDate.parse(e.getKey());
            String week = d.get(IsoFields.WEEK_BASED_YEAR) + "-W"
                    + String.format("%02d", d.get(IsoFields.WEEK_OF_WEEK_BASED_YEAR));
            amounts.merge(week, e.getValue(), BigDecimal::add);
            counts.merge(week, dailyCounts.getOrDefault(e.getKey(), 0L), Long::sum);
        }
        List<RevenueStatsDTO.WeeklyRevenueStats> list = new ArrayList<>();
        amounts.forEach((week, amount) -> {
            RevenueStatsDTO.WeeklyRevenueStats w = new RevenueStatsDTO.WeeklyRevenueStats();
            w.setWeek(week);
            w.setRevenue(amount);
            w.setOrderCount(counts.getOrDefault(week, 0L));
            list.add(w);
        });
        return list;
    }

    private List<RevenueStatsDTO.MonthlyRevenueStats> buildMonthly(Map<String, BigDecimal> dailyRevenue,
                                                                  Map<String, Long> dailyCounts) {
        Map<String, BigDecimal> amounts = new LinkedHashMap<>();
        Map<String, Long> counts = new HashMap<>();
        for (Map.Entry<String, BigDecimal> e : dailyRevenue.entrySet()) {
            LocalDate d = LocalDate.parse(e.getKey());
            String month = d.format(DateTimeFormatter.ofPattern("yyyy-MM"));
            amounts.merge(month, e.getValue(), BigDecimal::add);
            counts.merge(month, dailyCounts.getOrDefault(e.getKey(), 0L), Long::sum);
        }
        List<RevenueStatsDTO.MonthlyRevenueStats> list = new ArrayList<>();
        amounts.forEach((month, amount) -> {
            RevenueStatsDTO.MonthlyRevenueStats m = new RevenueStatsDTO.MonthlyRevenueStats();
            m.setMonth(month);
            m.setRevenue(amount);
            m.setOrderCount(counts.getOrDefault(month, 0L));
            list.add(m);
        });
        return list;
    }
}
