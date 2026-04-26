package com.petshop.integration.payment;

public enum PaymentStatus {
    PENDING("pending", "待支付"),
    PROCESSING("processing", "支付中"),
    SUCCESS("success", "支付成功"),
    FAILED("failed", "支付失败"),
    CANCELLED("cancelled", "已取消"),
    REFUNDED("refunded", "已退款"),
    PARTIAL_REFUNDED("partial_refunded", "部分退款");

    private final String code;
    private final String description;

    PaymentStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }

    public String getCode() {
        return code;
    }

    public String getDescription() {
        return description;
    }

    public static PaymentStatus fromCode(String code) {
        for (PaymentStatus status : values()) {
            if (status.code.equalsIgnoreCase(code)) {
                return status;
            }
        }
        throw new IllegalArgumentException("Unknown payment status: " + code);
    }
}
