package com.petshop.exception;

public class ApiGatewayException extends RuntimeException {

    private Integer code;

    public ApiGatewayException(String message) {
        super(message);
        this.code = 401;
    }

    public ApiGatewayException(Integer code, String message) {
        super(message);
        this.code = code;
    }

    public Integer getCode() {
        return code;
    }

    public void setCode(Integer code) {
        this.code = code;
    }
}
