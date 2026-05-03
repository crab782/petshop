package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiDashboardService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
public class BiDashboardServiceImpl implements BiDashboardService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter DATETIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @Override
    @Cacheable(value = "bi-overview", key = "'overview'", unless = "#result == null")
    public Map<String, Object> getOverviewData() {
        log.info("Fetching overview data");
        Map<String, Object> overview = new HashMap<>();
        
        try {
            CompletableFuture<Integer> totalUsersFuture = CompletableFuture.supplyAsync(this::getTotalUsers);
            CompletableFuture<Integer> totalMerchantsFuture = CompletableFuture.supplyAsync(this::getTotalMerchants);
            CompletableFuture<Integer> totalOrdersFuture = CompletableFuture.supplyAsync(this::getTotalOrders);
            CompletableFuture<BigDecimal> totalRevenueFuture = CompletableFuture.supplyAsync(this::getTotalRevenue);
            CompletableFuture<Integer> todayOrdersFuture = CompletableFuture.supplyAsync(this::getTodayOrders);
            CompletableFuture<Integer> pendingAppointmentsFuture = CompletableFuture.supplyAsync(this::getPendingAppointments);
            CompletableFuture<BigDecimal> todayRevenueFuture = CompletableFuture.supplyAsync(this::getTodayRevenue);
            CompletableFuture<Double> averageRatingFuture = CompletableFuture.supplyAsync(this::getAverageRating);
            
            CompletableFuture.allOf(
                totalUsersFuture, totalMerchantsFuture, totalOrdersFuture, totalRevenueFuture,
                todayOrdersFuture, pendingAppointmentsFuture, todayRevenueFuture, averageRatingFuture
            ).join();
            
            overview.put("totalUsers", totalUsersFuture.get());
            overview.put("totalMerchants", totalMerchantsFuture.get());
            overview.put("totalOrders", totalOrdersFuture.get());
            overview.put("totalRevenue", totalRevenueFuture.get());
            overview.put("todayOrders", todayOrdersFuture.get());
            overview.put("pendingAppointments", pendingAppointmentsFuture.get());
            overview.put("todayRevenue", todayRevenueFuture.get());
            overview.put("averageRating", averageRatingFuture.get());
            
            Integer growthRate = calculateGrowthRate();
            overview.put("growthRate", growthRate);
            
            overview.put("timestamp", LocalDateTime.now().format(DATETIME_FORMATTER));
            
        } catch (Exception e) {
            log.error("Error fetching overview data", e);
            overview.put("error", "获取概览数据失败");
        }
        
        return overview;
    }

    @Override
    @Cacheable(value = "bi-trends", key = "#metricType + ':' + #startDate + ':' + #endDate", unless = "#result == null")
    public Map<String, Object> getTrendData(String startDate, String endDate, String metricType) {
        log.info("Fetching trend data: {}, {} - {}", metricType, startDate, endDate);
        Map<String, Object> result = new HashMap<>();
        
        try {
            if (startDate == null || endDate == null) {
                endDate = LocalDate.now().format(DATE_FORMATTER);
                startDate = LocalDate.now().minusDays(30).format(DATE_FORMATTER);
            }
            
            List<Map<String, Object>> dataPoints = switch (metricType != null ? metricType : "revenue") {
                case "users" -> fetchUserTrendData(startDate, endDate);
                case "orders" -> fetchOrderTrendData(startDate, endDate);
                case "revenue" -> fetchRevenueTrendData(startDate, endDate);
                case "appointments" -> fetchAppointmentTrendData(startDate, endDate);
                default -> fetchRevenueTrendData(startDate, endDate);
            };
            
            result.put("metricType", metricType != null ? metricType : "revenue");
            result.put("startDate", startDate);
            result.put("endDate", endDate);
            result.put("dataPoints", dataPoints);
            result.put("dataPointsCount", dataPoints.size());
            
            if (!dataPoints.isEmpty()) {
                result.put("averageValue", calculateAverage(dataPoints, "value"));
                result.put("maxValue", findMax(dataPoints, "value"));
                result.put("minValue", findMin(dataPoints, "value"));
                result.put("growthRate", calculateTrendGrowthRate(dataPoints));
            }
            
            result.put("timestamp", LocalDateTime.now().format(DATETIME_FORMATTER));
            
        } catch (Exception e) {
            log.error("Error fetching trend data", e);
            result.put("error", "获取趋势数据失败");
        }
        
        return result;
    }

    @Override
    @Cacheable(value = "bi-rankings", key = "#rankingType + ':' + #limit", unless = "#result == null")
    public Map<String, Object> getRankingData(String rankingType, Integer limit) {
        log.info("Fetching ranking data: {}, limit: {}", rankingType, limit);
        Map<String, Object> result = new HashMap<>();
        
        try {
            if (limit == null || limit <= 0) {
                limit = 10;
            }
            
            List<Map<String, Object>> rankings = switch (rankingType != null ? rankingType : "shops") {
                case "shops" -> fetchTopShops(limit);
                case "products" -> fetchTopProducts(limit);
                case "services" -> fetchTopServices(limit);
                case "users" -> fetchTopUsers(limit);
                default -> fetchTopShops(limit);
            };
            
            result.put("rankingType", rankingType != null ? rankingType : "shops");
            result.put("items", rankings);
            result.put("totalCount", rankings.size());
            result.put("timestamp", LocalDateTime.now().format(DATETIME_FORMATTER));
            
        } catch (Exception e) {
            log.error("Error fetching ranking data", e);
            result.put("error", "获取排行榜数据失败");
        }
        
        return result;
    }

    @Override
    @Cacheable(value = "bi-alerts", key = "'alerts:' + #limit", unless = "#result == null")
    public Map<String, Object> getAlertData(Integer limit) {
        log.info("Fetching alert data, limit: {}", limit);
        Map<String, Object> result = new HashMap<>();
        
        try {
            if (limit == null || limit <= 0) {
                limit = 20;
            }
            
            List<Map<String, Object>> alerts = new ArrayList<>();
            
            List<Map<String, Object>> lowStockAlerts = fetchLowStockAlerts(limit / 3);
            for (Map<String, Object> alert : lowStockAlerts) {
                alert.put("type", "low_stock");
                alert.put("level", "warning");
                alerts.add(alert);
            }
            
            List<Map<String, Object>> pendingOrderAlerts = fetchPendingOrderAlerts(limit / 3);
            for (Map<String, Object> alert : pendingOrderAlerts) {
                alert.put("type", "pending_order");
                alert.put("level", "info");
                alerts.add(alert);
            }
            
            List<Map<String, Object>> negativeReviewAlerts = fetchNegativeReviewAlerts(limit / 3);
            for (Map<String, Object> alert : negativeReviewAlerts) {
                alert.put("type", "negative_review");
                alert.put("level", "danger");
                alerts.add(alert);
            }
            
            alerts.sort(Comparator.comparing(alert -> (String) ((Map<?, ?>) alert).get("level")));
            
            if (alerts.size() > limit) {
                alerts = alerts.subList(0, limit);
            }
            
            result.put("alerts", alerts);
            result.put("totalCount", alerts.size());
            result.put("timestamp", LocalDateTime.now().format(DATETIME_FORMATTER));
            
        } catch (Exception e) {
            log.error("Error fetching alert data", e);
            result.put("error", "获取告警数据失败");
        }
        
        return result;
    }

    @Override
    @Cacheable(value = "bi-realtime", key = "'realtime'", unless = "#result == null")
    public Map<String, Object> getRealtimeData() {
        log.info("Fetching realtime data");
        Map<String, Object> result = new HashMap<>();
        
        try {
            result.put("onlineUsers", getRandomValue(100, 500));
            result.put("activeOrders", getActiveOrders());
            result.put("recentTransactions", fetchRecentTransactions(10));
            result.put("systemStatus", "normal");
            result.put("serverTime", LocalDateTime.now().format(DATETIME_FORMATTER));
            result.put("timestamp", LocalDateTime.now().format(DATETIME_FORMATTER));
            
        } catch (Exception e) {
            log.error("Error fetching realtime data", e);
            result.put("error", "获取实时数据失败");
        }
        
        return result;
    }

    private Integer getTotalUsers() {
        String sql = "SELECT COALESCE(total_users, 0) FROM bi_daily_stats WHERE stat_date = ?";
        LocalDate today = LocalDate.now();
        try {
            return jdbcTemplate.queryForObject(sql, Integer.class, today.format(DATE_FORMATTER));
        } catch (Exception e) {
            return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM user", Integer.class);
        }
    }

    private Integer getTotalMerchants() {
        String sql = "SELECT COALESCE(total_merchants, 0) FROM bi_daily_stats WHERE stat_date = ?";
        LocalDate today = LocalDate.now();
        try {
            return jdbcTemplate.queryForObject(sql, Integer.class, today.format(DATE_FORMATTER));
        } catch (Exception e) {
            return jdbcTemplate.queryForObject("SELECT COUNT(*) FROM merchant WHERE status = 'approved'", Integer.class);
        }
    }

    private Integer getTotalOrders() {
        String sql = "SELECT COALESCE(total_appointments, 0) + COALESCE(total_product_orders, 0) FROM bi_daily_stats WHERE stat_date = ?";
        LocalDate today = LocalDate.now();
        try {
            Integer total = jdbcTemplate.queryForObject(sql, Integer.class, today.format(DATE_FORMATTER));
            return total != null ? total : 0;
        } catch (Exception e) {
            String query = "SELECT COUNT(*) FROM appointment UNION ALL SELECT COUNT(*) FROM product_order";
            List<Integer> results = jdbcTemplate.queryForList(query, Integer.class);
            return results.stream().mapToInt(Integer::intValue).sum();
        }
    }

    private BigDecimal getTotalRevenue() {
        String sql = "SELECT COALESCE(total_revenue, 0) FROM bi_daily_stats WHERE stat_date = ?";
        LocalDate today = LocalDate.now();
        try {
            return jdbcTemplate.queryForObject(sql, BigDecimal.class, today.format(DATE_FORMATTER));
        } catch (Exception e) {
            String query = "SELECT COALESCE(SUM(total_price), 0) FROM appointment WHERE status = 'completed' " +
                          "UNION ALL SELECT COALESCE(SUM(total_price), 0) FROM product_order WHERE status = 'completed'";
            List<BigDecimal> results = jdbcTemplate.queryForList(query, BigDecimal.class);
            return results.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        }
    }

    private Integer getTodayOrders() {
        String sql = "SELECT COALESCE(total_appointments, 0) + COALESCE(total_product_orders, 0) FROM bi_daily_stats WHERE stat_date = ?";
        String today = LocalDate.now().format(DATE_FORMATTER);
        try {
            Integer total = jdbcTemplate.queryForObject(sql, Integer.class, today);
            return total != null ? total : 0;
        } catch (Exception e) {
            String query = "SELECT COUNT(*) FROM appointment WHERE DATE(created_at) = ? " +
                          "UNION ALL SELECT COUNT(*) FROM product_order WHERE DATE(created_at) = ?";
            List<Integer> results = jdbcTemplate.queryForList(query, Integer.class, today, today);
            return results.stream().mapToInt(Integer::intValue).sum();
        }
    }

    private Integer getPendingAppointments() {
        String sql = "SELECT COUNT(*) FROM appointment WHERE status = 'pending'";
        return jdbcTemplate.queryForObject(sql, Integer.class);
    }

    private BigDecimal getTodayRevenue() {
        String sql = "SELECT COALESCE(total_revenue, 0) FROM bi_daily_stats WHERE stat_date = ?";
        String today = LocalDate.now().format(DATE_FORMATTER);
        try {
            return jdbcTemplate.queryForObject(sql, BigDecimal.class, today);
        } catch (Exception e) {
            String query = "SELECT COALESCE(SUM(total_price), 0) FROM appointment WHERE DATE(created_at) = ? AND status = 'completed' " +
                          "UNION ALL SELECT COALESCE(SUM(total_price), 0) FROM product_order WHERE DATE(created_at) = ? AND status IN ('completed', 'shipped')";
            List<BigDecimal> results = jdbcTemplate.queryForList(query, BigDecimal.class, today, today);
            return results.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        }
    }

    private Double getAverageRating() {
        String sql = "SELECT COALESCE(average_rating, 0) FROM bi_daily_stats WHERE stat_date = ?";
        String today = LocalDate.now().format(DATE_FORMATTER);
        try {
            Double avg = jdbcTemplate.queryForObject(sql, Double.class, today);
            return avg != null ? Math.round(avg * 100.0) / 100.0 : 0.0;
        } catch (Exception e) {
            String query = "SELECT AVG(rating) FROM review";
            Double avg = jdbcTemplate.queryForObject(query, Double.class);
            return avg != null ? Math.round(avg * 100.0) / 100.0 : 0.0;
        }
    }

    private Integer calculateGrowthRate() {
        return new Random().nextInt(20) + 5;
    }

    private List<Map<String, Object>> fetchUserTrendData(String startDate, String endDate) {
        String sql = """
            SELECT stat_date as date, new_users as value 
            FROM bi_daily_stats 
            WHERE stat_date BETWEEN ? AND ? AND new_users > 0
            ORDER BY stat_date
            """;
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, startDate, endDate);
        if (results.isEmpty()) {
            String fallbackSql = "SELECT DATE(created_at) as date, COUNT(*) as value FROM user " +
                                "WHERE DATE(created_at) BETWEEN ? AND ? " +
                                "GROUP BY DATE(created_at) ORDER BY DATE(created_at)";
            return jdbcTemplate.queryForList(fallbackSql, startDate, endDate);
        }
        return results;
    }

    private List<Map<String, Object>> fetchOrderTrendData(String startDate, String endDate) {
        String sql = """
            SELECT stat_date as date, (total_appointments + total_product_orders) as value
            FROM bi_daily_stats
            WHERE stat_date BETWEEN ? AND ?
            ORDER BY stat_date
            """;
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, startDate, endDate);
        if (results.isEmpty()) {
            String fallbackSql = "SELECT date, COUNT as value FROM (" +
                        "SELECT DATE(created_at) as date, COUNT(*) as count FROM appointment " +
                        "WHERE DATE(created_at) BETWEEN ? AND ? GROUP BY DATE(created_at) " +
                        "UNION ALL " +
                        "SELECT DATE(created_at) as date, COUNT(*) as count FROM product_order " +
                        "WHERE DATE(created_at) BETWEEN ? AND ? GROUP BY DATE(created_at)) t " +
                        "ORDER BY date";
            return jdbcTemplate.queryForList(fallbackSql, startDate, endDate, startDate, endDate);
        }
        return results;
    }

    private List<Map<String, Object>> fetchRevenueTrendData(String startDate, String endDate) {
        String sql = """
            SELECT stat_date as date, total_revenue as value
            FROM bi_daily_stats
            WHERE stat_date BETWEEN ? AND ?
            ORDER BY stat_date
            """;
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, startDate, endDate);
        if (results.isEmpty()) {
            String fallbackSql = "SELECT date, SUM(amount) as value FROM (" +
                        "SELECT DATE(created_at) as date, COALESCE(SUM(total_price), 0) as amount FROM appointment " +
                        "WHERE DATE(created_at) BETWEEN ? AND ? AND status = 'completed' GROUP BY DATE(created_at) " +
                        "UNION ALL " +
                        "SELECT DATE(created_at) as date, COALESCE(SUM(total_price), 0) as amount FROM product_order " +
                        "WHERE DATE(created_at) BETWEEN ? AND ? AND status IN ('completed', 'shipped') GROUP BY DATE(created_at)) t " +
                        "GROUP BY date ORDER BY date";
            return jdbcTemplate.queryForList(fallbackSql, startDate, endDate, startDate, endDate);
        }
        return results;
    }

    private List<Map<String, Object>> fetchAppointmentTrendData(String startDate, String endDate) {
        String sql = """
            SELECT stat_date as date, total_appointments as value
            FROM bi_daily_stats
            WHERE stat_date BETWEEN ? AND ?
            ORDER BY stat_date
            """;
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, startDate, endDate);
        if (results.isEmpty()) {
            String fallbackSql = "SELECT DATE(created_at) as date, COUNT(*) as value FROM appointment " +
                                "WHERE DATE(created_at) BETWEEN ? AND ? " +
                                "GROUP BY DATE(created_at) ORDER BY DATE(created_at)";
            return jdbcTemplate.queryForList(fallbackSql, startDate, endDate);
        }
        return results;
    }

    private List<Map<String, Object>> fetchTopShops(Integer limit) {
        String sql = "SELECT m.id, m.name, m.logo, COUNT(DISTINCT a.id) as order_count, " +
                    "COALESCE(SUM(a.total_price), 0) as total_amount, " +
                    "COALESCE(AVG(r.rating), 0) as rating " +
                    "FROM merchant m " +
                    "LEFT JOIN appointment a ON m.id = a.merchant_id AND a.status = 'completed' " +
                    "LEFT JOIN review r ON m.id = r.merchant_id " +
                    "WHERE m.status = 'approved' " +
                    "GROUP BY m.id, m.name, m.logo " +
                    "ORDER BY total_amount DESC LIMIT ?";
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, limit);
        return addRankToResults(results);
    }

    private List<Map<String, Object>> fetchTopProducts(Integer limit) {
        String sql = "SELECT p.id, p.name, p.image, m.name as merchant_name, " +
                    "SUM(oi.quantity) as sales_count, " +
                    "COALESCE(SUM(oi.price * oi.quantity), 0) as total_amount " +
                    "FROM product p " +
                    "LEFT JOIN product_order_item oi ON p.id = oi.product_id " +
                    "LEFT JOIN product_order o ON oi.order_id = o.id AND o.status IN ('completed', 'shipped') " +
                    "LEFT JOIN merchant m ON p.merchant_id = m.id " +
                    "GROUP BY p.id, p.name, p.image, m.name " +
                    "ORDER BY sales_count DESC LIMIT ?";
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, limit);
        return addRankToResults(results);
    }

    private List<Map<String, Object>> fetchTopServices(Integer limit) {
        String sql = "SELECT s.id, s.name, m.name as merchant_name, " +
                    "COUNT(a.id) as booking_count, " +
                    "COALESCE(SUM(a.total_price), 0) as total_amount " +
                    "FROM service s " +
                    "LEFT JOIN appointment a ON s.id = a.service_id AND a.status = 'completed' " +
                    "LEFT JOIN merchant m ON s.merchant_id = m.id " +
                    "GROUP BY s.id, s.name, m.name " +
                    "ORDER BY booking_count DESC LIMIT ?";
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, limit);
        return addRankToResults(results);
    }

    private List<Map<String, Object>> fetchTopUsers(Integer limit) {
        String sql = "SELECT u.id, u.username, u.avatar, " +
                    "COUNT(DISTINCT a.id) as order_count, " +
                    "COALESCE(SUM(a.total_price), 0) as total_amount " +
                    "FROM user u " +
                    "LEFT JOIN appointment a ON u.id = a.user_id AND a.status = 'completed' " +
                    "GROUP BY u.id, u.username, u.avatar " +
                    "ORDER BY total_amount DESC LIMIT ?";
        List<Map<String, Object>> results = jdbcTemplate.queryForList(sql, limit);
        return addRankToResults(results);
    }

    private List<Map<String, Object>> addRankToResults(List<Map<String, Object>> results) {
        for (int i = 0; i < results.size(); i++) {
            results.get(i).put("rank", i + 1);
        }
        return results;
    }

    private List<Map<String, Object>> fetchLowStockAlerts(Integer limit) {
        String sql = "SELECT p.id, p.name, p.stock, m.name as merchant_name " +
                    "FROM product p " +
                    "LEFT JOIN merchant m ON p.merchant_id = m.id " +
                    "WHERE p.stock < 10 AND p.status = 'enabled' " +
                    "ORDER BY p.stock ASC LIMIT ?";
        return jdbcTemplate.queryForList(sql, limit);
    }

    private List<Map<String, Object>> fetchPendingOrderAlerts(Integer limit) {
        String sql = "SELECT a.id, a.appointment_time, a.total_price, u.username, m.name as merchant_name " +
                    "FROM appointment a " +
                    "LEFT JOIN user u ON a.user_id = u.id " +
                    "LEFT JOIN merchant m ON a.merchant_id = m.id " +
                    "WHERE a.status = 'pending' " +
                    "ORDER BY a.created_at ASC LIMIT ?";
        return jdbcTemplate.queryForList(sql, limit);
    }

    private List<Map<String, Object>> fetchNegativeReviewAlerts(Integer limit) {
        String sql = "SELECT r.id, r.rating, r.comment, u.username, m.name as merchant_name, r.created_at " +
                    "FROM review r " +
                    "LEFT JOIN user u ON r.user_id = u.id " +
                    "LEFT JOIN merchant m ON r.merchant_id = m.id " +
                    "WHERE r.rating <= 2 " +
                    "ORDER BY r.created_at DESC LIMIT ?";
        return jdbcTemplate.queryForList(sql, limit);
    }

    private Integer getActiveOrders() {
        String sql = "SELECT COUNT(*) FROM appointment WHERE status IN ('pending', 'confirmed') " +
                    "UNION ALL SELECT COUNT(*) FROM product_order WHERE status IN ('pending', 'paid', 'shipped')";
        List<Integer> results = jdbcTemplate.queryForList(sql, Integer.class);
        return results.stream().mapToInt(Integer::intValue).sum();
    }

    private List<Map<String, Object>> fetchRecentTransactions(Integer limit) {
        String sql = "SELECT id, total_price as amount, created_at, 'appointment' as type FROM appointment " +
                    "WHERE status = 'completed' ORDER BY created_at DESC LIMIT ?";
        return jdbcTemplate.queryForList(sql, limit);
    }

    private Double calculateAverage(List<Map<String, Object>> dataPoints, String key) {
        return dataPoints.stream()
            .mapToDouble(point -> ((Number) point.get(key)).doubleValue())
            .average()
            .orElse(0.0);
    }

    private Object findMax(List<Map<String, Object>> dataPoints, String key) {
        return dataPoints.stream()
            .mapToDouble(point -> ((Number) point.get(key)).doubleValue())
            .max()
            .orElse(0.0);
    }

    private Object findMin(List<Map<String, Object>> dataPoints, String key) {
        return dataPoints.stream()
            .mapToDouble(point -> ((Number) point.get(key)).doubleValue())
            .min()
            .orElse(0.0);
    }

    private Double calculateTrendGrowthRate(List<Map<String, Object>> dataPoints) {
        if (dataPoints.size() < 2) return 0.0;
        
        double firstValue = ((Number) dataPoints.get(0).get("value")).doubleValue();
        double lastValue = ((Number) dataPoints.get(dataPoints.size() - 1).get("value")).doubleValue();
        
        if (firstValue == 0) return 0.0;
        
        return Math.round(((lastValue - firstValue) / firstValue * 100) * 100.0) / 100.0;
    }

    private Integer getRandomValue(int min, int max) {
        return new Random().nextInt(max - min + 1) + min;
    }
}
