package com.petshop.exception;

import lombok.Data;

/**
 * NotFoundException 异常类
 */
@Data
public class NotFoundException extends RuntimeException {
    
    private String code;
    
    public NotFoundException(String message) {
        super(message);
        this.code = "NOT_FOUND";
    }
    
    public NotFoundException(String code, String message) {
        super(message);
        this.code = code;
    }
}
