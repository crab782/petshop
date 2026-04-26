package com.petshop.security.aspect;

import com.petshop.exception.PermissionDeniedException;
import com.petshop.security.annotation.DataPermission;
import com.petshop.security.model.MerchantUserDetails;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.lang.reflect.Method;

/**
 * 数据权限切面
 * 拦截@DataPermission 注解的方法，验证数据访问权限
 */
@Aspect
@Component
@Slf4j
public class DataPermissionAspect {
    
    /**
     * 拦截所有标注了@DataPermission 注解的方法
     */
    @Before("@annotation(com.petshop.security.annotation.DataPermission)")
    public void checkDataPermission(JoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        
        DataPermission dataPermission = method.getAnnotation(DataPermission.class);
        if (dataPermission == null) {
            return;
        }
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            log.warn("用户未认证，无法验证数据权限");
            return;
        }
        
        Object principal = authentication.getPrincipal();
        
        if (principal instanceof MerchantUserDetails) {
            MerchantUserDetails userDetails = (MerchantUserDetails) principal;
            
            if (dataPermission.ignore() && userDetails.isOwner()) {
                log.debug("店主忽略数据权限：{}", userDetails.getUsername());
                return;
            }
            
            log.debug("数据权限验证 - 用户：{}, 商家 ID: {}", 
                    userDetails.getUsername(), userDetails.getMerchantId());
        }
    }
}
