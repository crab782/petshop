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
public class RefundResult {

    private boolean success;

    private String code;

    private String message;

    private String refundId;

    private String outRefundNo;

    private String transactionId;

    private BigDecimal refundAmount;

    private BigDecimal totalAmount;

    private String refundStatus;

    private LocalDateTime refundTime;

    private Map<String, String> extraData;

    public static RefundResult success(String refundId, String outRefundNo, BigDecimal refundAmount) {
        return RefundResult.builder()
                .success(true)
                .refundId(refundId)
                .outRefundNo(outRefundNo)
                .refundAmount(refundAmount)
                .refundStatus("SUCCESS")
                .build();
    }

    public static RefundResult fail(String code, String message) {
        return RefundResult.builder()
                .success(false)
                .code(code)
                .message(message)
                .refundStatus("FAILED")
                .build();
    }
}
