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
public class PaymentCallback {

    private String orderId;

    private String outTradeNo;

    private String transactionId;

    private PaymentStatus status;

    private BigDecimal amount;

    private String currency;

    private PaymentMethod paymentMethod;

    private String buyerId;

    private String buyerAccount;

    private LocalDateTime payTime;

    private String rawCallbackData;

    private Map<String, String> extraData;

    private boolean signatureValid;

    public boolean isPaymentSuccess() {
        return status == PaymentStatus.SUCCESS;
    }
}
