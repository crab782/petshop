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
public class PaymentResult {

    private boolean success;

    private String code;

    private String message;

    private String orderId;

    private String outTradeNo;

    private String transactionId;

    private PaymentStatus status;

    private BigDecimal amount;

    private String currency;

    private PaymentMethod paymentMethod;

    private String payUrl;

    private String qrCode;

    private String prepayId;

    private Map<String, String> extraData;

    private LocalDateTime payTime;

    private LocalDateTime expireTime;

    private String buyerId;

    private String buyerAccount;

    public static PaymentResult success(String orderId, String transactionId, PaymentStatus status) {
        return PaymentResult.builder()
                .success(true)
                .orderId(orderId)
                .transactionId(transactionId)
                .status(status)
                .build();
    }

    public static PaymentResult fail(String code, String message) {
        return PaymentResult.builder()
                .success(false)
                .code(code)
                .message(message)
                .status(PaymentStatus.FAILED)
                .build();
    }

    public static PaymentResult pending(String orderId, String prepayId, String payUrl) {
        return PaymentResult.builder()
                .success(true)
                .orderId(orderId)
                .prepayId(prepayId)
                .payUrl(payUrl)
                .status(PaymentStatus.PENDING)
                .build();
    }
}
