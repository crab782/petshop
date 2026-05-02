package com.petshop.util;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Slf4j
@Component
public class OrderNoGenerator {

    private final Map<String, AtomicLong> dailySequences = new ConcurrentHashMap<>();
    private final Map<String, Long> lastResetDate = new ConcurrentHashMap<>();

    private static final String DATE_FORMAT = "yyyyMMdd";
    private static final String ORDER_PREFIX = "ORD";
    private static final String PAYMENT_PREFIX = "PAY";
    private static final String REFUND_PREFIX = "REF";

    public String generateOrderNo() {
        return generateNo(ORDER_PREFIX);
    }

    public String generatePaymentNo() {
        return generateNo(PAYMENT_PREFIX);
    }

    public String generateRefundNo() {
        return generateNo(REFUND_PREFIX);
    }

    public String generateNo(String prefix) {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern(DATE_FORMAT));
        String key = prefix + ":" + dateStr;

        long currentDay = System.currentTimeMillis() / (24 * 60 * 60 * 1000);
        Long lastReset = lastResetDate.get(prefix);

        if (lastReset == null || lastReset != currentDay) {
            dailySequences.put(key, new AtomicLong(0));
            lastResetDate.put(prefix, currentDay);
        }

        AtomicLong sequence = dailySequences.computeIfAbsent(key, k -> new AtomicLong(0));
        long seq = sequence.incrementAndGet();

        String sequenceStr = String.format("%06d", seq);

        return prefix + dateStr + sequenceStr;
    }

    public void resetDailySequences() {
        dailySequences.clear();
        log.info("Daily sequences reset");
    }

    public long getCurrentSequence(String prefix) {
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern(DATE_FORMAT));
        String key = prefix + ":" + dateStr;
        AtomicLong sequence = dailySequences.get(key);
        return sequence != null ? sequence.get() : 0;
    }
}
