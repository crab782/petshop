package com.petshop.exception;

public class PaymentException extends RuntimeException {

    private String code;

    public PaymentException(String message) {
        super(message);
    }

    public PaymentException(String code, String message) {
        super(message);
        this.code = code;
    }

    public PaymentException(String message, Throwable cause) {
        super(message, cause);
    }

    public PaymentException(String code, String message, Throwable cause) {
        super(message, cause);
        this.code = code;
    }

    public String getCode() {
        return code;
    }
}
