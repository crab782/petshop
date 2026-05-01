package com.petshop.integration.payment;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentRequest {

    private String orderId;

    private String outTradeNo;

    private String subject;

    private String body;

    private BigDecimal amount;

    private String currency;

    private PaymentMethod paymentMethod;

    private PaymentType paymentType;

    private String notifyUrl;

    private String returnUrl;

    private String clientIp;

    private String userId;

    private String merchantId;

    private LocalDateTime expireTime;

    private Map<String, String> extraParams;

    private String openid;

    private String attach;

    public String getOutTradeNo() {
        if (outTradeNo == null || outTradeNo.isEmpty()) {
            return orderId;
        }
        return outTradeNo;
    }

    public String getOrderId() {
        return orderId;
    }

    public PaymentType getPaymentType() {
        return paymentType;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getAttach() {
        return attach;
    }

    public LocalDateTime getExpireTime() {
        return expireTime;
    }
}
