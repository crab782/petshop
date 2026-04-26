package com.petshop.security.aspect;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.security.annotation.OperationLog;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.OaOperationLogService;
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

/**
 * 操作日志切面
 * 拦截所有标注了@OperationLog 注解的方法，记录操作日志
 */
@Aspect
@Component
@Slf4j
public class OperationLogAspect {

    private final OaOperationLogService operationLogService;
    private final ObjectMapper objectMapper;

    public OperationLogAspect(OaOperationLogService operationLogService,
                               ObjectMapper objectMapper) {
        this.operationLogService = operationLogService;
        this.objectMapper = objectMapper;
    }

    @Around("@annotation(com.petshop.security.annotation.OperationLog)")
    public Object logOperation(ProceedingJoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        
        OperationLog operationLog = method.getAnnotation(OperationLog.class);
        if (operationLog == null) {
            return joinPoint.proceed();
        }
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        ServletRequestAttributes attributes = 
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        
        Integer merchantId = null;
        Integer operatorId = null;
        String operatorName = null;
        String ipAddress = null;
        String userAgent = null;
        
        if (authentication != null && authentication.isAuthenticated()) {
            Object principal = authentication.getPrincipal();
            if (principal instanceof MerchantUserDetails) {
                MerchantUserDetails userDetails = (MerchantUserDetails) principal;
                merchantId = userDetails.getMerchantId();
                operatorId = userDetails.getUserId();
                operatorName = userDetails.getUsername();
            }
        }
        
        if (attributes != null) {
            HttpServletRequest request = attributes.getRequest();
            ipAddress = request.getRemoteAddr();
            userAgent = request.getHeader("User-Agent");
        }
        
        Object beforeData = null;
        if (operationLog.recordBefore()) {
            beforeData = joinPoint.getArgs();
        }
        
        Object result = joinPoint.proceed();
        
        Object afterData = null;
        if (operationLog.recordAfter()) {
            afterData = result;
        }
        
        Integer objectId = extractObjectId(joinPoint, operationLog.objectIdParam());
        
        try {
            String beforeJson = beforeData != null ? objectMapper.writeValueAsString(beforeData) : null;
            String afterJson = afterData != null ? objectMapper.writeValueAsString(afterData) : null;
            
            operationLogService.logOperation(
                    merchantId,
                    operatorId,
                    operatorName,
                    operationLog.operationType(),
                    operationLog.objectType(),
                    objectId,
                    operationLog.description(),
                    beforeJson,
                    afterJson,
                    ipAddress,
                    userAgent,
                    null
            );
        } catch (Exception e) {
            log.error("记录操作日志失败：{}", e.getMessage(), e);
        }
        
        return result;
    }
    
    private Integer extractObjectId(ProceedingJoinPoint joinPoint, String paramName) {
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
}
