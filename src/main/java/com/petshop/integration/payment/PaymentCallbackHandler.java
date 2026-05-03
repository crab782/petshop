package com.petshop.integration.payment;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class PaymentCallbackHandler {

    private final Map<String, PaymentCallbackRecord> processedCallbacks = new ConcurrentHashMap<>();
    private static final long CALLBACK_EXPIRE_HOURS = 24;

    public void handleCallback(PaymentCallback callback) {
        log.info("Handling payment callback: orderId={}, status={}", callback.getOrderId(), callback.getStatus());
        processedCallbacks.put(callback.getOrderId(), new PaymentCallbackRecord());
    }

    public boolean processCallback(String paymentId, String callbackId, Map<String, Object> callbackData) {
        if (isCallbackProcessed(callbackId)) {
            log.warn("Callback already processed: {}", callbackId);
            return true;
        }

        try {
            log.info("Processing payment callback: paymentId={}, callbackId={}", paymentId, callbackId);

            markCallbackAsProcessed(callbackId, paymentId);

            log.info("Payment callback processed successfully: paymentId={}", paymentId);
            return true;
        } catch (Exception e) {
            log.error("Failed to process payment callback: paymentId={}, error={}", paymentId, e.getMessage(), e);
            return false;
        }
    }

    public boolean isCallbackProcessed(String callbackId) {
        PaymentCallbackRecord record = processedCallbacks.get(callbackId);
        if (record != null) {
            if (record.getProcessedAt().plusHours(CALLBACK_EXPIRE_HOURS).isAfter(LocalDateTime.now())) {
                return true;
            } else {
                processedCallbacks.remove(callbackId);
            }
        }
        return false;
    }

    private void markCallbackAsProcessed(String callbackId, String paymentId) {
        PaymentCallbackRecord record = new PaymentCallbackRecord();
        record.setCallbackId(callbackId);
        record.setPaymentId(paymentId);
        record.setProcessedAt(LocalDateTime.now());
        processedCallbacks.put(callbackId, record);
        log.info("Callback marked as processed: {}", callbackId);
    }

    public void clearExpiredCallbacks() {
        LocalDateTime expireTime = LocalDateTime.now().minusHours(CALLBACK_EXPIRE_HOURS);
        processedCallbacks.entrySet().removeIf(entry -> entry.getValue().getProcessedAt().isBefore(expireTime));
        log.info("Expired callbacks cleared");
    }

    private static class PaymentCallbackRecord {
        private String callbackId;
        private String paymentId;
        private LocalDateTime processedAt;

        public String getCallbackId() {
            return callbackId;
        }

        public void setCallbackId(String callbackId) {
            this.callbackId = callbackId;
        }

        public String getPaymentId() {
            return paymentId;
        }

        public void setPaymentId(String paymentId) {
            this.paymentId = paymentId;
        }

        public LocalDateTime getProcessedAt() {
            return processedAt;
        }

        public void setProcessedAt(LocalDateTime processedAt) {
            this.processedAt = processedAt;
        }
    }
}
