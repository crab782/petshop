package com.petshop.security.aspect;

import cn.hutool.core.util.StrUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.security.annotation.CategoryOperationLog;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.category.CategoryOperationLogService;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.lang.reflect.Method;
import java.util.HashMap;
import java.util.Map;

@Aspect
@Component
@Slf4j
public class CategoryOperationLogAspect {

    private final CategoryOperationLogService categoryOperationLogService;
    private final ObjectMapper objectMapper;

    public CategoryOperationLogAspect(CategoryOperationLogService categoryOperationLogService,
                                       ObjectMapper objectMapper) {
        this.categoryOperationLogService = categoryOperationLogService;
        this.objectMapper = objectMapper;
    }

    @Around("@annotation(com.petshop.security.annotation.CategoryOperationLog)")
    public Object logCategoryOperation(ProceedingJoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        
        CategoryOperationLog operationLog = method.getAnnotation(CategoryOperationLog.class);
        if (operationLog == null) {
            return joinPoint.proceed();
        }
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        ServletRequestAttributes attributes = 
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        Integer operatorId = null;
        String operatorType = "admin";
        String ipAddress = null;
        
        if (authentication != null && authentication.isAuthenticated()) {
            Object principal = authentication.getPrincipal();
            if (principal instanceof MerchantUserDetails) {
                MerchantUserDetails userDetails = (MerchantUserDetails) principal;
                operatorId = userDetails.getUserId();
                operatorType = "merchant";
            } else if (principal instanceof org.springframework.security.core.userdetails.User) {
                operatorId = extractAdminId(authentication);
                operatorType = "admin";
            }
        }
        
        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            ipAddress = request.getRemoteAddr();
        }
        
        Integer targetId = extractTargetId(joinPoint, operationLog.targetIdParam());
        
        Map<String, Object> detail = new HashMap<>();
        detail.put("methodName", method.getName());
        detail.put("description", operationLog.description());
        detail.put("parameters", extractParameters(joinPoint));
        
        Object result = joinPoint.proceed();
        
        detail.put("result", result);
        
        try {
            categoryOperationLogService.logOperation(
                    operatorId,
                    operatorType,
                    operationLog.operationType(),
                    operationLog.targetType(),
                    targetId,
                    detail,
                    ipAddress
            );
        } catch (Exception e) {
            log.error("记录类目操作日志失败：{}", e.getMessage(), e);
        }
        
        return result;
    }
    
    private Integer extractTargetId(ProceedingJoinPoint joinPoint, String paramName) {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        String[] parameterNames = signature.getParameterNames();
        Object[] args = joinPoint.getArgs();
        
        for (int i = 0; i < parameterNames.length; i++) {
            if (parameterNames[i].equals(paramName) && args[i] instanceof Integer) {
                return (Integer) args[i];
            }
        }
        
        return null;
    }

    private Integer extractAdminId(Authentication authentication) {
        try {
            Object principal = authentication.getPrincipal();
            if (principal instanceof org.springframework.security.core.userdetails.User) {
                org.springframework.security.core.userdetails.User user = 
                        (org.springframework.security.core.userdetails.User) principal;
                if (StrUtil.isNumeric(user.getUsername())) {
                    return Integer.parseInt(user.getUsername());
                }
            }
        } catch (Exception e) {
            log.warn("提取管理员 ID 失败：{}", e.getMessage());
        }
        return null;
    }

    private Map<String, Object> extractParameters(ProceedingJoinPoint joinPoint) {
        Map<String, Object> parameters = new HashMap<>();
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        String[] parameterNames = signature.getParameterNames();
        Object[] args = joinPoint.getArgs();
        
        for (int i = 0; i < parameterNames.length; i++) {
            Object arg = args[i];
            if (arg != null && !(arg instanceof Integer)) {
                try {
                    parameters.put(parameterNames[i], objectMapper.writeValueAsString(arg));
                } catch (Exception e) {
                    parameters.put(parameterNames[i], arg.toString());
                }
            }
        }
        
        return parameters;
    }
}
