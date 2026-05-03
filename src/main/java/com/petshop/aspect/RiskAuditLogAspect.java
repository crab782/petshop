package com.petshop.aspect;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.annotation.RiskAuditLog;

import com.petshop.service.RiskAuditLogService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.lang.reflect.Method;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Aspect
@Component
@Slf4j
public class RiskAuditLogAspect {

    @Autowired
    private RiskAuditLogService riskAuditLogService;

    @Autowired
    private ObjectMapper objectMapper;

    @Pointcut("@annotation(com.petshop.annotation.RiskAuditLog)")
    public void riskAuditLogPointcut() {
    }

    @Around("riskAuditLogPointcut()")
    public Object around(ProceedingJoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        RiskAuditLog auditLogAnnotation = method.getAnnotation(RiskAuditLog.class);

        com.petshop.entity.RiskAuditLog auditLog = new com.petshop.entity.RiskAuditLog();
        
        try {
            fillBasicInfo(auditLog, auditLogAnnotation, joinPoint, method);
            
            Object result = joinPoint.proceed();
            
            riskAuditLogService.logAudit(auditLog);
            
            return result;
        } catch (Exception e) {
            log.error("风控审计日志记录失败：{}", e.getMessage(), e);
            throw e;
        }
    }

    private void fillBasicInfo(com.petshop.entity.RiskAuditLog log, com.petshop.annotation.RiskAuditLog annotation,
                               ProceedingJoinPoint joinPoint, Method method) throws Exception {
        log.setContentType(annotation.contentType());
        log.setAction(annotation.action());
        log.setReason(annotation.reason());
        
        Integer contentId = extractContentId(joinPoint, annotation.contentIdParam());
        log.setContentId(contentId);
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() != null) {
            Object principal = authentication.getPrincipal();
            if (!"anonymousUser".equals(principal)) {
                log.setOperatorId(extractOperatorId(principal));
                log.setOperatorType(extractOperatorType(principal));
            }
        }
        
        if (log.getOperatorType() == null) {
            log.setOperatorType("system");
        }
        
        if (annotation.recordDetails()) {
            Map<String, Object> params = new HashMap<>();
            Object[] args = joinPoint.getArgs();
            String[] paramNames = ((MethodSignature) joinPoint.getSignature()).getParameterNames();
            if (paramNames != null && args != null) {
                for (int i = 0; i < args.length; i++) {
                    if (args[i] != null && !(args[i] instanceof HttpServletRequest)) {
                        params.put(paramNames[i], args[i]);
                    }
                }
            }
            if (!params.isEmpty()) {
                log.setDetails(objectMapper.writeValueAsString(params));
            }
        }
        
        log.setCreatedAt(LocalDateTime.now());
    }

    private Integer extractContentId(ProceedingJoinPoint joinPoint, String paramName) {
        if (paramName == null || paramName.isEmpty()) {
            return null;
        }
        
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        String[] parameterNames = signature.getParameterNames();
        Object[] args = joinPoint.getArgs();
        
        for (int i = 0; i < parameterNames.length; i++) {
            if (parameterNames[i].equals(paramName)) {
                if (args[i] instanceof Integer) {
                    return (Integer) args[i];
                } else if (args[i] instanceof Number) {
                    return ((Number) args[i]).intValue();
                }
            }
        }
        
        return null;
    }

    private Integer extractOperatorId(Object principal) {
        if (principal instanceof com.petshop.security.model.UserDetails) {
            return ((com.petshop.security.model.UserDetails) principal).getUserId();
        } else if (principal instanceof com.petshop.security.model.MerchantUserDetails) {
            return ((com.petshop.security.model.MerchantUserDetails) principal).getUserId();
        } else if (principal instanceof com.petshop.security.model.AdminUserDetails) {
            return ((com.petshop.security.model.AdminUserDetails) principal).getUserId();
        }
        return null;
    }

    private String extractOperatorType(Object principal) {
        if (principal instanceof com.petshop.security.model.UserDetails) {
            return "user";
        } else if (principal instanceof com.petshop.security.model.MerchantUserDetails) {
            return "merchant";
        } else if (principal instanceof com.petshop.security.model.AdminUserDetails) {
            return "admin";
        }
        return null;
    }
}
