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
public class RefundRequest {

    private String orderId;

    private String outTradeNo;

    private String transactionId;

    private String refundId;

    private String outRefundNo;

    private BigDecimal totalAmount;

    private BigDecimal refundAmount;

    private String reason;

    private String notifyUrl;

    private String userId;

    private String merchantId;

    private Map<String, String> extraParams;
}
