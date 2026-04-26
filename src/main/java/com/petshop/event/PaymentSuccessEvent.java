package com.petshop.event;

import lombok.Getter;
import org.springframework.context.ApplicationEvent;

import java.math.BigDecimal;

@Getter
public class PaymentSuccessEvent extends ApplicationEvent {

    private final Integer orderId;
    private final Integer userId;
    private final Integer merchantId;
    private final String orderType;
    private final BigDecimal amount;
    private final String transactionId;

    public PaymentSuccessEvent(Object source, Integer orderId, Integer userId, Integer merchantId,
                               String orderType, BigDecimal amount, String transactionId) {
        super(source);
        this.orderId = orderId;
        this.userId = userId;
        this.merchantId = merchantId;
        this.orderType = orderType;
        this.amount = amount;
        this.transactionId = transactionId;
    }
}
