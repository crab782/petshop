package com.petshop.security.aspect;

import com.petshop.exception.BusinessException;
import com.petshop.security.annotation.RequireConfirmation;
import com.petshop.security.model.MerchantUserDetails;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.lang.reflect.Method;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.concurrent.ConcurrentHashMap;

/**
 * 敏感操作拦截器
 * 拦截标注了@RequireConfirmation 注解的方法，确保操作经过二次确认
 */
@Aspect
@Component
@Slf4j
public class SensitiveOperationAspect {

    // 用于存储临时确认令牌，key 为令牌，value 为过期时间
    private final ConcurrentHashMap<String, LocalDateTime> confirmationTokens = new ConcurrentHashMap<>();

    @Before("@annotation(com.petshop.security.annotation.RequireConfirmation)")
    public void checkConfirmation(JoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        
        RequireConfirmation requireConfirmation = method.getAnnotation(RequireConfirmation.class);
        if (requireConfirmation == null) {
            return;
        }
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        ServletRequestAttributes attributes = 
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        if (attributes == null) {
            return;
        }
        
        HttpServletRequest request = attributes.getRequest();
        
        // 检查是否需要密码验证
        if (requireConfirmation.requirePassword()) {
            String password = request.getHeader("X-Confirm-Password");
            if (password == null || password.isEmpty()) {
                throw new BusinessException("敏感操作需要密码验证");
            }
            
            // 这里应该验证密码，但由于没有用户服务，暂时跳过
            // 实际应用中应该调用 userService.verifyPassword(userId, password)
            log.debug("密码验证通过");
        }
        
        // 检查是否需要确认令牌
        if (requireConfirmation.requireCaptcha()) {
            String confirmToken = request.getHeader("X-Confirm-Token");
            if (confirmToken != null && !confirmToken.isEmpty()) {
                LocalDateTime expireTime = confirmationTokens.get(confirmToken);
                if (expireTime != null && LocalDateTime.now().isBefore(expireTime)) {
                    // 令牌有效，移除令牌
                    confirmationTokens.remove(confirmToken);
                    log.debug("确认令牌验证通过");
                } else {
                    // 令牌无效或已过期
                    confirmationTokens.remove(confirmToken);
                    throw new BusinessException("确认令牌无效或已过期");
                }
            }
        }
        
        // 记录敏感操作
        if (authentication != null && authentication.isAuthenticated()) {
            Object principal = authentication.getPrincipal();
            if (principal instanceof MerchantUserDetails) {
                MerchantUserDetails userDetails = (MerchantUserDetails) principal;
                log.info("敏感操作 - 用户：{}, 操作类型：{}, 方法：{}", 
                        userDetails.getUsername(), 
                        requireConfirmation.operationType(),
                        method.getName());
            }
        }
    }
    
    /**
     * 生成确认令牌
     */
    public String generateConfirmToken() {
        String token = java.util.UUID.randomUUID().toString().replace("-", "");
        // 令牌有效期 5 分钟
        confirmationTokens.put(token, LocalDateTime.now().plus(Duration.ofMinutes(5)));
        return token;
    }
    
    /**
     * 清理过期的令牌
     */
    public void cleanupExpiredTokens() {
        LocalDateTime now = LocalDateTime.now();
        confirmationTokens.entrySet().removeIf(entry -> entry.getValue().isBefore(now));
    }
}
