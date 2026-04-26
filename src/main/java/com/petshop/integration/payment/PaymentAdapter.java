package com.petshop.integration.payment;

public interface PaymentAdapter {

    PaymentMethod getPaymentMethod();

    PaymentResult createPayment(PaymentRequest request);

    PaymentResult queryPayment(String orderId, String outTradeNo);

    RefundResult refund(RefundRequest request);

    PaymentCallback handleCallback(String callbackData);

    boolean verifyCallback(String callbackData, String signature);

    boolean closePayment(String orderId, String outTradeNo);

    default boolean isSupported(PaymentType type) {
        return true;
    }

    default String getAdapterName() {
        return getPaymentMethod().getDescription() + "适配器";
    }
}
