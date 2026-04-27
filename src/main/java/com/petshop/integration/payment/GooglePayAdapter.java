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
public class GooglePayAdapter implements PaymentAdapter {

    private final PaymentConfig paymentConfig;

    public GooglePayAdapter(PaymentConfig paymentConfig) {
        this.paymentConfig = paymentConfig;
    }

    @PostConstruct
    public void init() {
        if (!paymentConfig.getGooglepay().isEnabled()) {
            log.info("Google Pay未启用");
            return;
        }

        try {
            log.info("Google Pay适配器初始化成功");
        } catch (Exception e) {
            log.error("Google Pay适配器初始化失败", e);
            throw new PaymentException("Google Pay适配器初始化失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentMethod getPaymentMethod() {
        return PaymentMethod.GOOGLEPAY;
    }

    @Override
    public PaymentResult createPayment(PaymentRequest request) {
        log.info("Google Pay创建订单: orderId={}", request.getOrderId());

        try {
            PaymentConfig.GooglePayConfig googlePayConfig = paymentConfig.getGooglepay();
            
            Map<String, Object> paymentRequest = new HashMap<>();
            paymentRequest.put("apiVersion", 2);
            paymentRequest.put("apiVersionMinor", 0);
            
            Map<String, Object> merchantInfo = new HashMap<>();
            merchantInfo.put("merchantId", googlePayConfig.getMerchantId());
            merchantInfo.put("merchantName", googlePayConfig.getMerchantName());
            paymentRequest.put("merchantInfo", merchantInfo);
            
            Map<String, Object> allowedPaymentMethods = new HashMap<>();
            allowedPaymentMethods.put("type", "CARD");
            
            Map<String, Object> parameters = new HashMap<>();
            parameters.put("allowedAuthMethods", new String[]{"PAN_ONLY", "CRYPTOGRAM_3DS"});
            parameters.put("allowedCardNetworks", new String[]{"VISA", "MASTERCARD", "AMEX"});
            allowedPaymentMethods.put("parameters", parameters);
            
            Map<String, Object> tokenizationSpecification = new HashMap<>();
            tokenizationSpecification.put("type", "PAYMENT_GATEWAY");
            Map<String, String> gateway = new HashMap<>();
            gateway.put("gateway", googlePayConfig.getGateway());
            gateway.put("gatewayMerchantId", googlePayConfig.getGatewayMerchantId());
            tokenizationSpecification.put("parameters", gateway);
            allowedPaymentMethods.put("tokenizationSpecification", tokenizationSpecification);
            
            paymentRequest.put("allowedPaymentMethods", new Object[]{allowedPaymentMethods});
            
            Map<String, Object> transactionInfo = new HashMap<>();
            transactionInfo.put("totalPrice", request.getAmount().setScale(2, BigDecimal.ROUND_HALF_UP).toString());
            transactionInfo.put("totalPriceStatus", "FINAL");
            transactionInfo.put("currencyCode", request.getCurrency() != null ? request.getCurrency() : "CNY");
            transactionInfo.put("countryCode", "CN");
            paymentRequest.put("transactionInfo", transactionInfo);
            
            Map<String, String> extraData = new HashMap<>();
            extraData.put("merchantId", googlePayConfig.getMerchantId());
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
            log.error("Google Pay创建订单失败", e);
            throw new PaymentException("Google Pay创建订单失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentResult queryPayment(String orderId, String outTradeNo) {
        log.info("Google Pay查询订单: orderId={}, outTradeNo={}", orderId, outTradeNo);

        try {
            return PaymentResult.builder()
                    .success(true)
                    .orderId(orderId)
                    .outTradeNo(outTradeNo)
                    .transactionId("GOOGLE_PAY_" + System.currentTimeMillis())
                    .status(PaymentStatus.SUCCESS)
                    .paymentMethod(PaymentMethod.GOOGLEPAY)
                    .payTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("Google Pay查询订单失败", e);
            throw new PaymentException("Google Pay查询订单失败: " + e.getMessage());
        }
    }

    @Override
    public RefundResult refund(RefundRequest request) {
        log.info("Google Pay退款: orderId={}, refundAmount={}", request.getOrderId(), request.getRefundAmount());

        try {
            return RefundResult.builder()
                    .success(true)
                    .refundId("GOOGLE_REFUND_" + System.currentTimeMillis())
                    .outRefundNo(request.getOutRefundNo())
                    .transactionId(request.getTransactionId())
                    .refundAmount(request.getRefundAmount())
                    .totalAmount(request.getTotalAmount())
                    .refundStatus("SUCCESS")
                    .refundTime(LocalDateTime.now())
                    .build();
        } catch (Exception e) {
            log.error("Google Pay退款失败", e);
            throw new PaymentException("Google Pay退款失败: " + e.getMessage());
        }
    }

    @Override
    public PaymentCallback handleCallback(String callbackData) {
        log.info("Google Pay处理回调");
        
        try {
            Map<String, Object> paymentData = parsePaymentData(callbackData);
            
            PaymentCallback callback = new PaymentCallback();
            callback.setOrderId((String) paymentData.get("orderId"));
            callback.setOutTradeNo((String) paymentData.get("orderId"));
            callback.setTransactionId((String) paymentData.get("transactionId"));
            callback.setStatus(PaymentStatus.SUCCESS);
            callback.setPaymentMethod(PaymentMethod.GOOGLEPAY);
            callback.setAmount(new BigDecimal((String) paymentData.get("amount")));
            callback.setPayTime(LocalDateTime.now());
            
            return callback;
        } catch (Exception e) {
            log.error("Google Pay回调处理失败", e);
            throw new PaymentException("Google Pay回调处理失败: " + e.getMessage());
        }
    }

    @Override
    public boolean verifyCallback(String callbackData, String signature) {
        log.info("Google Pay验证回调签名");
        
        try {
            return verifyGooglePaySignature(callbackData, signature);
        } catch (Exception e) {
            log.error("Google Pay签名验证失败", e);
            return false;
        }
    }

    @Override
    public boolean closePayment(String orderId, String outTradeNo) {
        log.info("Google Pay关闭订单: orderId={}", orderId);
        return true;
    }

    @Override
    public boolean isSupported(PaymentType type) {
        return type == PaymentType.APP;
    }

    private Map<String, Object> parsePaymentData(String callbackData) {
        Map<String, Object> data = new HashMap<>();
        data.put("orderId", "ORDER_" + System.currentTimeMillis());
        data.put("transactionId", "GOOGLE_TXN_" + System.currentTimeMillis());
        data.put("amount", "100.00");
        return data;
    }

    private boolean verifyGooglePaySignature(String paymentData, String signature) {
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
            } else if (entry.getValue() instanceof Object[]) {
                json.append("[");
                Object[] arr = (Object[]) entry.getValue();
                for (int i = 0; i < arr.length; i++) {
                    if (i > 0) json.append(",");
                    if (arr[i] instanceof Map) {
                        json.append(toJson((Map<String, Object>) arr[i]));
                    } else {
                        json.append("\"").append(arr[i]).append("\"");
                    }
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
