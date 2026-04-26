package com.petshop.service.bi.impl;

import com.petshop.service.bi.BiAggregationService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;

/**
 * BI 聚合服务实现类
 * 负责定时聚合统计数据到预计算表
 */
@Slf4j
@Service
public class BiAggregationServiceImpl implements BiAggregationService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    @Override
    @Scheduled(cron = "0 5 0 * * ?")
    @Transactional
    public void aggregateDailyStats() {
        aggregateDailyStats(LocalDate.now().minusDays(1));
    }

    @Override
    @Transactional
    public void aggregateDailyStats(LocalDate date) {
        log.info("Starting daily aggregation for date: {}", date);
        long startTime = System.currentTimeMillis();

        try {
            String dateStr = date.format(DATE_FORMATTER);
            String nextDateStr = date.plusDays(1).format(DATE_FORMATTER);

            aggregateUserStats(date, dateStr, nextDateStr);
            aggregateMerchantStats(date, dateStr, nextDateStr);
            aggregateAppointmentStats(date, dateStr, nextDateStr);
            aggregateProductOrderStats(date, dateStr, nextDateStr);
            aggregateRevenueStats(date, dateStr, nextDateStr);
            aggregateReviewStats(date, dateStr);

            log.info("Daily aggregation completed for date: {}, duration: {}ms", 
                date, System.currentTimeMillis() - startTime);

        } catch (Exception e) {
            log.error("Daily aggregation failed for date: {}", date, e);
            throw new RuntimeException("Daily aggregation failed", e);
        }
    }

    @Override
    @Scheduled(cron = "0 10 0 1 * ?")
    @Transactional
    public void aggregateMonthlyStats() {
        aggregateMonthlyStats(YearMonth.now().minusMonths(1));
    }

    @Override
    @Transactional
    public void aggregateMonthlyStats(YearMonth month) {
        log.info("Starting monthly aggregation for: {}", month);
        long startTime = System.currentTimeMillis();

        try {
            int year = month.getYear();
            int monthValue = month.getMonthValue();
            String startDate = month.atDay(1).format(DATE_FORMATTER);
            String endDate = month.plusMonths(1).atDay(1).format(DATE_FORMATTER);

            String sql = """
                INSERT INTO bi_monthly_stats 
                (stat_year, stat_month, total_users, new_users, total_merchants, new_merchants,
                 total_appointments, completed_appointments, cancelled_appointments,
                 total_product_orders, completed_product_orders, cancelled_product_orders,
                 total_revenue, appointment_revenue, product_revenue,
                 average_rating, total_reviews)
                SELECT ?, ?,
                    (SELECT COUNT(*) FROM user),
                    (SELECT COUNT(*) FROM user WHERE created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM merchant WHERE status = 'approved'),
                    (SELECT COUNT(*) FROM merchant WHERE status = 'approved' AND created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM appointment WHERE created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM appointment WHERE status = 'completed' AND created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM appointment WHERE status = 'cancelled' AND created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM product_order WHERE created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM product_order WHERE status = 'completed' AND created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM product_order WHERE status = 'cancelled' AND created_at >= ? AND created_at < ?),
                    (SELECT COALESCE(SUM(total_price), 0) FROM appointment WHERE status = 'completed' AND created_at >= ? AND created_at < ?)
                    +
                    (SELECT COALESCE(SUM(total_price), 0) FROM product_order WHERE status IN ('completed', 'shipped') AND created_at >= ? AND created_at < ?),
                    (SELECT COALESCE(SUM(total_price), 0) FROM appointment WHERE status = 'completed' AND created_at >= ? AND created_at < ?),
                    (SELECT COALESCE(SUM(total_price), 0) FROM product_order WHERE status IN ('completed', 'shipped') AND created_at >= ? AND created_at < ?),
                    (SELECT COALESCE(AVG(rating), 0) FROM review WHERE created_at >= ? AND created_at < ?),
                    (SELECT COUNT(*) FROM review WHERE created_at >= ? AND created_at < ?)
                FROM DUAL
                ON DUPLICATE KEY UPDATE
                    total_users = VALUES(total_users),
                    new_users = VALUES(new_users),
                    total_merchants = VALUES(total_merchants),
                    new_merchants = VALUES(new_merchants),
                    total_appointments = VALUES(total_appointments),
                    completed_appointments = VALUES(completed_appointments),
                    cancelled_appointments = VALUES(cancelled_appointments),
                    total_product_orders = VALUES(total_product_orders),
                    completed_product_orders = VALUES(completed_product_orders),
                    cancelled_product_orders = VALUES(cancelled_product_orders),
                    total_revenue = VALUES(total_revenue),
                    appointment_revenue = VALUES(appointment_revenue),
                    product_revenue = VALUES(product_revenue),
                    average_rating = VALUES(average_rating),
                    total_reviews = VALUES(total_reviews)
                """;

            jdbcTemplate.update(sql,
                year, monthValue,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate,
                startDate, endDate
            );

            log.info("Monthly aggregation completed for: {}, duration: {}ms", 
                month, System.currentTimeMillis() - startTime);

        } catch (Exception e) {
            log.error("Monthly aggregation failed for: {}", month, e);
            throw new RuntimeException("Monthly aggregation failed", e);
        }
    }

    @Override
    @Scheduled(cron = "0 15 0 * * ?")
    @Transactional
    public void aggregateMerchantStats() {
        log.info("Starting merchant daily aggregation");
        long startTime = System.currentTimeMillis();

        try {
            LocalDate date = LocalDate.now().minusDays(1);
            String dateStr = date.format(DATE_FORMATTER);
            String nextDateStr = date.plusDays(1).format(DATE_FORMATTER);

            String sql = """
                INSERT INTO bi_merchant_daily_stats 
                (merchant_id, stat_date, total_appointments, completed_appointments,
                 total_revenue, total_product_orders, product_revenue,
                 total_reviews, average_rating)
                SELECT 
                    m.id as merchant_id,
                    ? as stat_date,
                    COUNT(DISTINCT a.id) as total_appointments,
                    COUNT(DISTINCT CASE WHEN a.status = 'completed' THEN a.id END) as completed_appointments,
                    COALESCE(SUM(DISTINCT a.total_price), 0) as total_revenue,
                    COUNT(DISTINCT po.id) as total_product_orders,
                    COALESCE(SUM(DISTINCT po.total_price), 0) as product_revenue,
                    COUNT(DISTINCT r.id) as total_reviews,
                    COALESCE(AVG(r.rating), 0) as average_rating
                FROM merchant m
                LEFT JOIN appointment a ON m.id = a.merchant_id AND DATE(a.created_at) = ?
                LEFT JOIN product_order po ON m.id = po.merchant_id AND DATE(po.created_at) = ?
                LEFT JOIN review r ON m.id = r.merchant_id AND DATE(r.created_at) = ?
                WHERE m.status = 'approved'
                GROUP BY m.id
                ON DUPLICATE KEY UPDATE
                    total_appointments = VALUES(total_appointments),
                    completed_appointments = VALUES(completed_appointments),
                    total_revenue = VALUES(total_revenue),
                    total_product_orders = VALUES(total_product_orders),
                    product_revenue = VALUES(product_revenue),
                    total_reviews = VALUES(total_reviews),
                    average_rating = VALUES(average_rating)
                """;

            jdbcTemplate.update(sql, dateStr, dateStr, dateStr, dateStr);

            log.info("Merchant daily aggregation completed, duration: {}ms", 
                System.currentTimeMillis() - startTime);

        } catch (Exception e) {
            log.error("Merchant daily aggregation failed", e);
            throw new RuntimeException("Merchant daily aggregation failed", e);
        }
    }

    @Override
    @Scheduled(cron = "0 20 0 * * ?")
    @Transactional
    public void aggregateServiceStats() {
        log.info("Starting service daily aggregation");
        long startTime = System.currentTimeMillis();

        try {
            LocalDate date = LocalDate.now().minusDays(1);
            String dateStr = date.format(DATE_FORMATTER);
            String nextDateStr = date.plusDays(1).format(DATE_FORMATTER);

            String sql = """
                INSERT INTO bi_service_daily_stats 
                (service_id, merchant_id, stat_date, total_bookings, completed_bookings, total_revenue)
                SELECT 
                    s.id as service_id,
                    s.merchant_id,
                    ? as stat_date,
                    COUNT(a.id) as total_bookings,
                    COUNT(CASE WHEN a.status = 'completed' THEN a.id END) as completed_bookings,
                    COALESCE(SUM(a.total_price), 0) as total_revenue
                FROM service s
                LEFT JOIN appointment a ON s.id = a.service_id AND DATE(a.created_at) = ?
                GROUP BY s.id, s.merchant_id
                ON DUPLICATE KEY UPDATE
                    total_bookings = VALUES(total_bookings),
                    completed_bookings = VALUES(completed_bookings),
                    total_revenue = VALUES(total_revenue)
                """;

            jdbcTemplate.update(sql, dateStr, dateStr);

            log.info("Service daily aggregation completed, duration: {}ms", 
                System.currentTimeMillis() - startTime);

        } catch (Exception e) {
            log.error("Service daily aggregation failed", e);
            throw new RuntimeException("Service daily aggregation failed", e);
        }
    }

    @Override
    @Scheduled(cron = "0 25 0 * * ?")
    @Transactional
    public void aggregateProductStats() {
        log.info("Starting product daily aggregation");
        long startTime = System.currentTimeMillis();

        try {
            LocalDate date = LocalDate.now().minusDays(1);
            String dateStr = date.format(DATE_FORMATTER);

            String sql = """
                INSERT INTO bi_product_daily_stats 
                (product_id, merchant_id, stat_date, total_sales, total_revenue)
                SELECT 
                    p.id as product_id,
                    p.merchant_id,
                    ? as stat_date,
                    COALESCE(SUM(oi.quantity), 0) as total_sales,
                    COALESCE(SUM(oi.price * oi.quantity), 0) as total_revenue
                FROM product p
                LEFT JOIN product_order_item oi ON p.id = oi.product_id
                LEFT JOIN product_order o ON oi.order_id = o.id AND DATE(o.created_at) = ?
                    AND o.status IN ('completed', 'shipped')
                GROUP BY p.id, p.merchant_id
                ON DUPLICATE KEY UPDATE
                    total_sales = VALUES(total_sales),
                    total_revenue = VALUES(total_revenue)
                """;

            jdbcTemplate.update(sql, dateStr, dateStr);

            log.info("Product daily aggregation completed, duration: {}ms", 
                System.currentTimeMillis() - startTime);

        } catch (Exception e) {
            log.error("Product daily aggregation failed", e);
            throw new RuntimeException("Product daily aggregation failed", e);
        }
    }

    private void aggregateUserStats(LocalDate date, String dateStr, String nextDateStr) {
        String sql = """
            INSERT INTO bi_daily_stats 
            (stat_date, total_users, new_users)
            SELECT ?, 
                (SELECT COUNT(*) FROM user),
                (SELECT COUNT(*) FROM user WHERE DATE(created_at) = ?)
            FROM DUAL
            ON DUPLICATE KEY UPDATE
                total_users = VALUES(total_users),
                new_users = VALUES(new_users)
            """;
        jdbcTemplate.update(sql, dateStr, dateStr);
    }

    private void aggregateMerchantStats(LocalDate date, String dateStr, String nextDateStr) {
        String sql = """
            INSERT INTO bi_daily_stats 
            (stat_date, total_merchants, new_merchants)
            SELECT ?,
                (SELECT COUNT(*) FROM merchant WHERE status = 'approved'),
                (SELECT COUNT(*) FROM merchant WHERE status = 'approved' AND DATE(created_at) = ?)
            FROM DUAL
            ON DUPLICATE KEY UPDATE
                total_merchants = VALUES(total_merchants),
                new_merchants = VALUES(new_merchants)
            """;
        jdbcTemplate.update(sql, dateStr, dateStr);
    }

    private void aggregateAppointmentStats(LocalDate date, String dateStr, String nextDateStr) {
        String sql = """
            INSERT INTO bi_daily_stats 
            (stat_date, total_appointments, completed_appointments, cancelled_appointments)
            SELECT ?,
                (SELECT COUNT(*) FROM appointment WHERE DATE(created_at) = ?),
                (SELECT COUNT(*) FROM appointment WHERE status = 'completed' AND DATE(created_at) = ?),
                (SELECT COUNT(*) FROM appointment WHERE status = 'cancelled' AND DATE(created_at) = ?)
            FROM DUAL
            ON DUPLICATE KEY UPDATE
                total_appointments = VALUES(total_appointments),
                completed_appointments = VALUES(completed_appointments),
                cancelled_appointments = VALUES(cancelled_appointments)
            """;
        jdbcTemplate.update(sql, dateStr, dateStr, dateStr, dateStr);
    }

    private void aggregateProductOrderStats(LocalDate date, String dateStr, String nextDateStr) {
        String sql = """
            INSERT INTO bi_daily_stats 
            (stat_date, total_product_orders, completed_product_orders, cancelled_product_orders)
            SELECT ?,
                (SELECT COUNT(*) FROM product_order WHERE DATE(created_at) = ?),
                (SELECT COUNT(*) FROM product_order WHERE status = 'completed' AND DATE(created_at) = ?),
                (SELECT COUNT(*) FROM product_order WHERE status = 'cancelled' AND DATE(created_at) = ?)
            FROM DUAL
            ON DUPLICATE KEY UPDATE
                total_product_orders = VALUES(total_product_orders),
                completed_product_orders = VALUES(completed_product_orders),
                cancelled_product_orders = VALUES(cancelled_product_orders)
            """;
        jdbcTemplate.update(sql, dateStr, dateStr, dateStr, dateStr);
    }

    private void aggregateRevenueStats(LocalDate date, String dateStr, String nextDateStr) {
        String sql = """
            INSERT INTO bi_daily_stats 
            (stat_date, total_revenue, appointment_revenue, product_revenue)
            SELECT ?,
                (SELECT COALESCE(SUM(total_price), 0) FROM appointment 
                    WHERE status = 'completed' AND DATE(created_at) = ?)
                +
                (SELECT COALESCE(SUM(total_price), 0) FROM product_order 
                    WHERE status IN ('completed', 'shipped') AND DATE(created_at) = ?),
                (SELECT COALESCE(SUM(total_price), 0) FROM appointment 
                    WHERE status = 'completed' AND DATE(created_at) = ?),
                (SELECT COALESCE(SUM(total_price), 0) FROM product_order 
                    WHERE status IN ('completed', 'shipped') AND DATE(created_at) = ?)
            FROM DUAL
            ON DUPLICATE KEY UPDATE
                total_revenue = VALUES(total_revenue),
                appointment_revenue = VALUES(appointment_revenue),
                product_revenue = VALUES(product_revenue)
            """;
        jdbcTemplate.update(sql, dateStr, dateStr, dateStr, dateStr, dateStr);
    }

    private void aggregateReviewStats(LocalDate date, String dateStr) {
        String sql = """
            INSERT INTO bi_daily_stats 
            (stat_date, average_rating, total_reviews)
            SELECT ?,
                (SELECT COALESCE(AVG(rating), 0) FROM review WHERE DATE(created_at) = ?),
                (SELECT COUNT(*) FROM review WHERE DATE(created_at) = ?)
            FROM DUAL
            ON DUPLICATE KEY UPDATE
                average_rating = VALUES(average_rating),
                total_reviews = VALUES(total_reviews)
            """;
        jdbcTemplate.update(sql, dateStr, dateStr, dateStr);
    }

    @Override
    @Transactional
    public void clearDailyStats(LocalDate date) {
        String sql = "DELETE FROM bi_daily_stats WHERE stat_date = ?";
        jdbcTemplate.update(sql, date.format(DATE_FORMATTER));
        log.info("Cleared daily stats for date: {}", date);
    }

    @Override
    @Transactional
    public void clearMonthlyStats(YearMonth month) {
        String sql = "DELETE FROM bi_monthly_stats WHERE stat_year = ? AND stat_month = ?";
        jdbcTemplate.update(sql, month.getYear(), month.getMonthValue());
        log.info("Cleared monthly stats for: {}", month);
    }
}
