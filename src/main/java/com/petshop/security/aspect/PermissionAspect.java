package com.petshop.security.aspect;

import com.petshop.exception.PermissionDeniedException;
import com.petshop.security.annotation.RequirePermission;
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
import java.util.Arrays;
import java.util.List;

/**
 * 权限验证切面
 * 拦截@RequirePermission 注解的方法，验证用户权限
 */
@Aspect
@Component
@Slf4j
public class PermissionAspect {
    
    /**
     * 拦截所有标注了@RequirePermission 注解的方法
     */
    @Before("@annotation(com.petshop.security.annotation.RequirePermission)")
    public void checkPermission(JoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        
        RequirePermission requirePermission = method.getAnnotation(RequirePermission.class);
        if (requirePermission == null) {
            return;
        }
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            log.warn("用户未认证，访问受限资源：{}", method.getName());
            throw new PermissionDeniedException("用户未认证，请先登录");
        }
        
        // 平台管理员拥有所有平台端权限
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equalsIgnoreCase(a.getAuthority()));
        if (isAdmin) {
            log.debug("平台管理员权限校验通过：{}", authentication.getName());
            return;
        }

        Object principal = authentication.getPrincipal();
        if (!(principal instanceof MerchantUserDetails)) {
            log.warn("用户类型不正确：{}", principal.getClass().getName());
            throw new PermissionDeniedException("用户类型不正确");
        }
        
        MerchantUserDetails userDetails = (MerchantUserDetails) principal;
        
        String[] requiredPermissions = requirePermission.value();
        String[] requiredRoles = requirePermission.roles();
        boolean requireAll = requirePermission.requireAll();
        String message = requirePermission.message();
        
        log.debug("权限验证 - 用户：{}, 请求权限：{}, 请求角色：{}, 要求全部：{}", 
                userDetails.getUsername(), 
                Arrays.toString(requiredPermissions),
                Arrays.toString(requiredRoles),
                requireAll);
        
        boolean hasPermission = false;
        boolean hasRole = false;
        
        if (requiredPermissions.length > 0) {
            hasPermission = hasAnyPermission(userDetails, requiredPermissions);
        }
        
        if (requiredRoles.length > 0) {
            hasRole = hasAnyRole(userDetails, requiredRoles);
        }
        
        if (requireAll) {
            if (requiredPermissions.length > 0 && requiredRoles.length > 0) {
                if (!hasPermission || !hasRole) {
                    log.warn("权限验证失败 - 用户：{}, 缺少权限或角色", userDetails.getUsername());
                    throw new PermissionDeniedException(message, 
                            hasPermission ? null : String.join(",", requiredPermissions),
                            hasRole ? null : String.join(",", requiredRoles));
                }
            } else if (requiredPermissions.length > 0 && !hasPermission) {
                log.warn("权限验证失败 - 用户：{}, 缺少权限：{}", userDetails.getUsername(), 
                        Arrays.toString(requiredPermissions));
                throw new PermissionDeniedException(message, String.join(",", requiredPermissions));
            } else if (requiredRoles.length > 0 && !hasRole) {
                log.warn("权限验证失败 - 用户：{}, 缺少角色：{}", userDetails.getUsername(), 
                        Arrays.toString(requiredRoles));
                throw new PermissionDeniedException(message, null, String.join(",", requiredRoles));
            }
        } else {
            if (requiredPermissions.length > 0 && requiredRoles.length > 0) {
                if (!hasPermission && !hasRole) {
                    log.warn("权限验证失败 - 用户：{}, 缺少权限和角色", userDetails.getUsername());
                    throw new PermissionDeniedException(message, 
                            String.join(",", requiredPermissions),
                            String.join(",", requiredRoles));
                }
            } else if (requiredPermissions.length > 0 && !hasPermission) {
                log.warn("权限验证失败 - 用户：{}, 缺少权限：{}", userDetails.getUsername(), 
                        Arrays.toString(requiredPermissions));
                throw new PermissionDeniedException(message, String.join(",", requiredPermissions));
            } else if (requiredRoles.length > 0 && !hasRole) {
                log.warn("权限验证失败 - 用户：{}, 缺少角色：{}", userDetails.getUsername(), 
                        Arrays.toString(requiredRoles));
                throw new PermissionDeniedException(message, null, String.join(",", requiredRoles));
            }
        }
        
        log.debug("权限验证成功 - 用户：{}", userDetails.getUsername());
    }
    
    /**
     * 检查用户是否拥有任一权限
     */
    private boolean hasAnyPermission(MerchantUserDetails userDetails, String[] permissions) {
        List<String> userPermissions = userDetails.getPermissions();
        if (userPermissions == null || userPermissions.isEmpty()) {
            return false;
        }
        
        return Arrays.stream(permissions)
                .anyMatch(userPermissions::contains);
    }
    
    /**
     * 检查用户是否拥有任一角色
     */
    private boolean hasAnyRole(MerchantUserDetails userDetails, String[] roles) {
        String userRole = userDetails.getRole();
        if (userRole == null) {
            return false;
        }
        
        return Arrays.stream(roles)
                .anyMatch(role -> role.equalsIgnoreCase(userRole));
    }
}
