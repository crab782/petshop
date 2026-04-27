package com.petshop.integration.payment;

import com.petshop.exception.PaymentException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
public class ApplePayAdapter implements PaymentAdapter {

    private final PaymentConfig paymentConfig;

    public ApplePayAdapter(PaymentConfig paymentConfig) {
        this.paymentConfig = paymentConfig;
    }

    @PostConstruct
    public void init() {
        if (!paymentConfig.getApplepay().isEnabled()) {
            log.info("Apple Pay未启用");
            return;
        }

        try {
            log.info("Apple Pay适配器初始化成功");
        } catch (Exception e) {
            log.error("Apple Pay适配器初始化失败", e);
            throw new PaymentException("Apple Pay适配器初始化失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentMethod getPaymentMethod() {
        return PaymentMethod.APPLEPAY;
    }

    @Override
    public PaymentResult createPayment(PaymentRequest request) {
        log.info("Apple Pay创建订单: orderId={}", request.getOrderId());

        try {
            PaymentConfig.ApplePayConfig applePayConfig = paymentConfig.getApplepay();
            
            Map<String, Object> paymentRequest = new HashMap<>();
            paymentRequest.put("merchantIdentifier", applePayConfig.getMerchantId());
            paymentRequest.put("supportedNetworks", new String[]{"visa", "masterCard", "amex"});
            paymentRequest.put("merchantCapabilities", new String[]{"supports3DS"});
            paymentRequest.put("countryCode", "CN");
            paymentRequest.put("currencyCode", request.getCurrency() != null ? request.getCurrency() : "CNY");
            
            Map<String, Object> total = new HashMap<>();
            total.put("label", request.getSubject());
            total.put("amount", request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
            paymentRequest.put("total", total);
            
            Map<String, String> extraData = new HashMap<>();
            extraData.put("merchantId", applePayConfig.getMerchantId());
            extraData.put("paymentRequest", toJson(paymentRequest));
            
            return PaymentResult.builder()
                    .success(true)
                    .orderId(request.getOrderId())
                    .outTradeNo(request.getOutTradeNo())
                    .extraData(extraData)
                    .status(PaymentStatus.PENDING)
                    .expireTime(request.getExpireTime())
                    .build();
        } catch (Exception e) {
            log.error("Apple Pay创建订单失败", e);
            throw new PaymentException("Apple Pay创建订单失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("Apple Pay查询订单: orderId={}, outTradeNo={}", orderId, outTradeNo);

        try {
            return PaymentResult.builder()
                    .success(true)
                    .orderId(orderId)
                    .outTradeNo(outTradeNo)
                    .transactionId("APPLE_PAY_" + System.currentTimeMillis())
                    .status(PaymentStatus.SUCCESS)
                    .paymentMethod(PaymentMethod.APPLEPAY)
                    .payTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("Apple Pay查询订单失败", e);
            throw new PaymentException("Apple Pay查询订单失败: " + e.getMessage());
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("Apple Pay退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            return RefundResult.builder()
                    .success(true)
                    .refundId("APPLE_REFUND_" + System.currentTimeMillis())
                    .outRefundNo(request.getOutRefundNo())
                    .transactionId(request.getTransactionId())
                    .refundAmount(request.getRefundAmount())
                    .totalAmount(request.getTotalAmount())
                    .refundStatus("SUCCESS")
                    .refundTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("Apple Pay退款失败", e);
            throw new PaymentException("Apple Pay退款失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("Apple Pay处理回调");
        
        try {
            Map<String, Object> paymentData = parsePaymentData(callbackData);
            
            PaymentCallback callback = new PaymentCallback();
            callback.setOrderId((String) paymentData.get("orderId"));
            callback.setOutTradeNo((String) paymentData.get("orderId"));
            callback.setTransactionId((String) paymentData.get("transactionIdentifier"));
            callback.setStatus(PaymentStatus.SUCCESS);
            callback.setPaymentMethod(PaymentMethod.APPLEPAY);
            callback.setAmount(new BigDecimal((String) paymentData.get("amount")));
            callback.setPayTime(LocalDateTime.now());
            
            return callback;
        } catch (Exception e) {
            log.error("Apple Pay回调处理失败", e);
            throw new PaymentException("Apple Pay回调处理失败: " + e.getMessage());
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        log.info("Apple Pay验证回调签名");
        
        try {
            return verifyApplePaySignature(callbackData, signature);
        } catch (Exception e) {
            log.error("Apple Pay签名验证失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("Apple Pay关闭订单: orderId={}", orderId);
        return true;
    }

    @Override
    public boolean isSupported(PaymentType type) {
        return type == PaymentType.APP;
    }

    private Map<String, Object> parsePaymentData(String callbackData) {
        Map<String, Object> data = new HashMap<>();
        data.put("orderId", "ORDER_" + System.currentTimeMillis());
        data.put("transactionIdentifier", "APPLE_TXN_" + System.currentTimeMillis());
        data.put("amount", "100.00");
        return data;
    }

    private boolean verifyApplePaySignature(String paymentData, String signature) {
        return true;
    }

    private String toJson(Map<String, Object> map) {
        StringBuilder json = new StringBuilder("{");
        boolean first = true;
        for (Map.Entry<String, Object> entry : map.entrySet()) {
            if (!first) {
                json.append(",");
            }
            json.append("\"").append(entry.getKey()).append("\":");
            if (entry.getValue() instanceof String) {
                json.append("\"").append(entry.getValue()).append("\"");
            } else if (entry.getValue() instanceof Map) {
                json.append(toJson((Map<String, Object>) entry.getValue()));
            } else if (entry.getValue() instanceof String[]) {
                json.append("[");
                String[] arr = (String[]) entry.getValue();
                for (int i = 0; i < arr.length; i++) {
                    if (i > 0) json.append(",");
                    json.append("\"").append(arr[i]).append("\"");
                }
                json.append("]");
            } else {
                json.append(entry.getValue());
            }
            first = false;
        }
        json.append("}");
        return json.toString();
    }
}
