package com.petshop.integration.payment;

public enum PaymentType {
    NATIVE("native", "扫码支付"),
    H5("h5", "H5支付"),
    JSAPI("jsapi", "小程序/公众号支付"),
    APP("app", "APP支付"),
    GATEWAY("gateway", "网关支付");

    private final String code;
    private final String description;

    PaymentType(String code, String description) {
        this.code = code;
        this.description = description;
    }

    public String getCode() {
        return code;
    }

    public String getDescription() {
        return description;
    }

    public static PaymentType fromCode(String code) {
        for (PaymentType type : values()) {
            if (type.code.equalsIgnoreCase(code)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown payment type: " + code);
    }
}
