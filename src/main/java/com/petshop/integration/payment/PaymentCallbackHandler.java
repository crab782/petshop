package com.petshop.integration.payment;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentCallbackHandler {

    private final StringRedisTemplate redisTemplate;
    private static final String CALLBACK_IDEMPOTENT_KEY_PREFIX = "payment:callback:";
    private static final long IDEMPOTENT_EXPIRE_HOURS = 24;

    public void handleCallback(PaymentCallback callback) {
        String transactionId = callback.getTransactionId();
        
        if (!checkIdempotent(transactionId)) {
            log.warn("重复的支付回调: transactionId={}", transactionId);
            return;
        }

        try {
            processCallback(callback);
            
            markAsProcessed(transactionId);
            
            log.info("支付回调处理成功: orderId={}, status={}", 
                    callback.getOrderId(), callback.getStatus());
        } catch (Exception e) {
            log.error("支付回调处理失败: orderId={}", callback.getOrderId(), e);
            
            removeIdempotentKey(transactionId);
            
            throw e;
        }
    }

    private void processCallback(PaymentCallback callback) {
        if (callback.isPaymentSuccess()) {
            handlePaymentSuccess(callback);
        } else {
            handlePaymentFailed(callback);
        }
    }

    private void handlePaymentSuccess(PaymentCallback callback) {
        log.info("支付成功: orderId={}, transactionId={}, amount={}", 
                callback.getOrderId(), callback.getTransactionId(), callback.getAmount());
        
        // TODO: 更新订单状态
        // TODO: 发送通知
        // TODO: 记录支付日志
    }

    private void handlePaymentFailed(PaymentCallback callback) {
        log.warn("支付失败: orderId={}, status={}", callback.getOrderId(), callback.getStatus());
        
        // TODO: 更新订单状态
        // TODO: 发送通知
        // TODO: 记录支付日志
    }

    private boolean checkIdempotent(String transactionId) {
        String key = CALLBACK_IDEMPOTENT_KEY_PREFIX + transactionId;
        Boolean absent = redisTemplate.opsForValue()
                .setIfAbsent(key, "processing", IDEMPOTENT_EXPIRE_HOURS, TimeUnit.HOURS);
        return Boolean.TRUE.equals(absent);
    }

    private void markAsProcessed(String transactionId) {
        String key = CALLBACK_IDEMPOTENT_KEY_PREFIX + transactionId;
        redisTemplate.opsForValue().set(key, "processed", IDEMPOTENT_EXPIRE_HOURS, TimeUnit.HOURS);
    }

    private void removeIdempotentKey(String transactionId) {
        String key = CALLBACK_IDEMPOTENT_KEY_PREFIX + transactionId;
        redisTemplate.delete(key);
    }
}
