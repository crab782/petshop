package com.petshop.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

/**
 * 权限不足异常
 * 当用户没有足够权限访问资源时抛出
 */
@ResponseStatus(HttpStatus.FORBIDDEN)
public class PermissionDeniedException extends RuntimeException {
    
    private final String permissionCode;
    private final String requiredRole;
    
    public PermissionDeniedException(String message) {
        super(message);
        this.permissionCode = null;
        this.requiredRole = null;
    }
    
    public PermissionDeniedException(String message, String permissionCode) {
        super(message);
        this.permissionCode = permissionCode;
        this.requiredRole = null;
    }
    
    public PermissionDeniedException(String message, String permissionCode, String requiredRole) {
        super(message);
        this.permissionCode = permissionCode;
        this.requiredRole = requiredRole;
    }
    
    public String getPermissionCode() {
        return permissionCode;
    }
    
    public String getRequiredRole() {
        return requiredRole;
    }
}
