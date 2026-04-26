package com.petshop.util;

import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.TimeUnit;

@Component
public class OrderNoGenerator {

    @Resource
    private RedisTemplate<String, Object> redisTemplate;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");

    private static final String ORDER_TYPE_APPOINTMENT = "AP";
    private static final String ORDER_TYPE_PRODUCT = "PR";

    private static final int SEQUENCE_KEY_EXPIRE_DAYS = 30;

    public enum OrderType {
        APPOINTMENT("AP"),
        PRODUCT("PR");

        private final String code;

        OrderType(String code) {
            this.code = code;
        }

        public String getCode() {
            return code;
        }
    }

    /**
     * Generate appointment order number
     * Format: AP + yyyyMMdd + timestamp(10) + random(4)
     * Example: AP2026050112345678901234
     */
    public String generateAppointmentOrderNo() {
        return generateOrderNo(OrderType.APPOINTMENT);
    }

    /**
     * Generate product order number
     * Format: PR + yyyyMMdd + timestamp(10) + random(4)
     * Example: PR2026050112345678905678
     */
    public String generateProductOrderNo() {
        return generateOrderNo(OrderType.PRODUCT);
    }

    /**
     * Generate order number with specified type
     * @param orderType the type of order
     * @return unique order number
     */
    public String generateOrderNo(OrderType orderType) {
        String dateStr = LocalDateTime.now().format(DATE_FORMATTER);
        String sequenceKey = "order:no:sequence:" + orderType.getCode() + ":" + dateStr;

        long sequence;
        try {
            sequence = redisTemplate.opsForValue().increment(sequenceKey);
            if (sequence == 1) {
                redisTemplate.expire(sequenceKey, SEQUENCE_KEY_EXPIRE_DAYS, TimeUnit.DAYS);
            }
        } catch (Exception e) {
            sequence = System.currentTimeMillis() % 1000000;
        }

        long timestamp = System.currentTimeMillis() / 100;

        int random = (int) (Math.random() * 10000);

        StringBuilder orderNo = new StringBuilder();
        orderNo.append(orderType.getCode());
        orderNo.append(dateStr);
        orderNo.append(String.format("%010d", timestamp));
        orderNo.append(String.format("%04d", random));

        return orderNo.toString();
    }

    /**
     * Generate order number with custom type
     * @param typePrefix 2-character type prefix
     * @return unique order number
     */
    public String generateOrderNo(String typePrefix) {
        if (typePrefix == null || typePrefix.length() != 2) {
            throw new IllegalArgumentException("Type prefix must be exactly 2 characters");
        }

        String dateStr = LocalDateTime.now().format(DATE_FORMATTER);
        String sequenceKey = "order:no:sequence:" + typePrefix.toUpperCase() + ":" + dateStr;

        long sequence;
        try {
            sequence = redisTemplate.opsForValue().increment(sequenceKey);
            if (sequence == 1) {
                redisTemplate.expire(sequenceKey, SEQUENCE_KEY_EXPIRE_DAYS, TimeUnit.DAYS);
            }
        } catch (Exception e) {
            sequence = System.currentTimeMillis() % 1000000;
        }

        long timestamp = System.currentTimeMillis() / 100;

        int random = (int) (Math.random() * 10000);

        StringBuilder orderNo = new StringBuilder();
        orderNo.append(typePrefix.toUpperCase());
        orderNo.append(dateStr);
        orderNo.append(String.format("%010d", timestamp));
        orderNo.append(String.format("%04d", random));

        return orderNo.toString();
    }

    /**
     * Validate order number format
     * @param orderNo the order number to validate
     * @return true if valid
     */
    public boolean validateOrderNo(String orderNo) {
        if (orderNo == null || orderNo.length() != 26) {
            return false;
        }

        String typePrefix = orderNo.substring(0, 2);
        String dateStr = orderNo.substring(2, 10);
        String timestamp = orderNo.substring(10, 20);
        String random = orderNo.substring(20, 24);

        if (!typePrefix.matches("[A-Z]{2}")) {
            return false;
        }

        if (!dateStr.matches("\\d{8}")) {
            return false;
        }

        try {
            LocalDateTime.parse(dateStr, DATE_FORMATTER);
        } catch (Exception e) {
            return false;
        }

        if (!timestamp.matches("\\d{10}")) {
            return false;
        }

        if (!random.matches("\\d{4}")) {
            return false;
        }

        return true;
    }

    /**
     * Extract order type from order number
     * @param orderNo the order number
     * @return order type code (2 characters)
     */
    public String extractOrderType(String orderNo) {
        if (orderNo == null || orderNo.length() < 2) {
            return null;
        }
        return orderNo.substring(0, 2);
    }

    /**
     * Extract order date from order number
     * @param orderNo the order number
     * @return order date as LocalDateTime
     */
    public LocalDateTime extractOrderDate(String orderNo) {
        if (orderNo == null || orderNo.length() < 10) {
            return null;
        }
        String dateStr = orderNo.substring(2, 10);
        try {
            return LocalDateTime.parse(dateStr, DATE_FORMATTER);
        } catch (Exception e) {
            return null;
        }
    }
}
