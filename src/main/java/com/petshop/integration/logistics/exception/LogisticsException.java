package com.petshop.integration.logistics.exception;

public class LogisticsException extends RuntimeException {

    private String providerCode;
    private String errorCode;

    public LogisticsException(String message) {
        super(message);
    }

    public LogisticsException(String message, Throwable cause) {
        super(message, cause);
    }

    public LogisticsException(String providerCode, String errorCode, String message) {
        super(message);
        this.providerCode = providerCode;
        this.errorCode = errorCode;
    }

    public LogisticsException(String providerCode, String errorCode, String message, Throwable cause) {
        super(message, cause);
        this.providerCode = providerCode;
        this.errorCode = errorCode;
    }

    public String getProviderCode() {
        return providerCode;
    }

    public String getErrorCode() {
        return errorCode;
    }
}
