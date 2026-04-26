package com.petshop.util;

import com.petshop.exception.PermissionDeniedException;
import com.petshop.security.model.MerchantUserDetails;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

/**
 * 权限验证工具类
 * 用于在 Service 层进行权限验证
 */
@Component
public class PermissionUtil {
    
    /**
     * 获取当前登录的商家用户信息
     */
    public MerchantUserDetails getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }
        
        Object principal = authentication.getPrincipal();
        if (principal instanceof MerchantUserDetails) {
            return (MerchantUserDetails) principal;
        }
        
        return null;
    }
    
    /**
     * 获取当前商家的 merchantId
     */
    public Integer getCurrentMerchantId() {
        MerchantUserDetails user = getCurrentUser();
        if (user == null) {
            throw new PermissionDeniedException("用户未登录");
        }
        return user.getMerchantId();
    }
    
    /**
     * 验证用户是否有所需权限
     */
    public void checkPermission(String permission) {
        MerchantUserDetails user = getCurrentUser();
        if (user == null) {
            throw new PermissionDeniedException("用户未登录");
        }
        
        if (!user.hasPermission(permission)) {
            throw new PermissionDeniedException("权限不足：" + permission);
        }
    }
    
    /**
     * 验证用户是否是店主
     */
    public void checkOwner() {
        MerchantUserDetails user = getCurrentUser();
        if (user == null) {
            throw new PermissionDeniedException("用户未登录");
        }
        
        if (!user.isOwner()) {
            throw new PermissionDeniedException("只有店主才能执行此操作");
        }
    }
    
    /**
     * 验证用户是否是店主或经理
     */
    public void checkManagerOrOwner() {
        MerchantUserDetails user = getCurrentUser();
        if (user == null) {
            throw new PermissionDeniedException("用户未登录");
        }
        
        if (!user.isManager() && !user.isOwner()) {
            throw new PermissionDeniedException("只有店主或经理才能执行此操作");
        }
    }
    
    /**
     * 验证数据是否属于当前商家
     * @param dataMerchantId 数据的商家 ID
     */
    public void checkDataOwnership(Integer dataMerchantId) {
        if (dataMerchantId == null) {
            throw new PermissionDeniedException("数据无效");
        }
        
        Integer currentMerchantId = getCurrentMerchantId();
        if (!currentMerchantId.equals(dataMerchantId)) {
            throw new PermissionDeniedException("无权访问其他商家的数据");
        }
    }
    
    /**
     * 验证用户是否有任一权限
     */
    public boolean hasAnyPermission(String... permissions) {
        MerchantUserDetails user = getCurrentUser();
        if (user == null) {
            return false;
        }
        
        for (String permission : permissions) {
            if (user.hasPermission(permission)) {
                return true;
            }
        }
        
        return false;
    }
    
    /**
     * 验证用户是否有所需权限（返回布尔值）
     */
    public boolean hasPermission(String permission) {
        MerchantUserDetails user = getCurrentUser();
        return user != null && user.hasPermission(permission);
    }
}
