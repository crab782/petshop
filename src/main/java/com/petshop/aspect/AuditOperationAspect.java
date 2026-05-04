package com.petshop.aspect;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.annotation.AuditOperation;
import com.petshop.entity.audit.AuditOperationLog;
import com.petshop.service.audit.AuditOperationLogService;
import jakarta.servlet.http.HttpServletRequest;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.aspectj.lang.reflect.MethodSignature;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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

/**
 * 审计操作切面
 */
@Aspect
@Component
public class AuditOperationAspect {

    private static final Logger logger = LoggerFactory.getLogger(AuditOperationAspect.class);

    @Autowired(required = false)
    private AuditOperationLogService auditOperationLogService;

    @Autowired
    private ObjectMapper objectMapper;

    @Pointcut("@annotation(com.petshop.annotation.AuditOperation)")
    public void auditPointcut() {
    }

    @Around("auditPointcut()")
    public Object around(ProceedingJoinPoint joinPoint) throws Throwable {
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        AuditOperation auditOperation = method.getAnnotation(AuditOperation.class);

        AuditOperationLog log = new AuditOperationLog();
        long startTime = System.currentTimeMillis();

        try {
            // 填充基本信息
            fillBasicInfo(log, auditOperation, joinPoint, method);

            // 执行目标方法
            Object result = joinPoint.proceed();

            // 记录成功状态
            log.setStatus("success");
            log.setResponseCode(200);

            // 记录执行时间
            long executionTime = System.currentTimeMillis() - startTime;
            log.setExecutionTime((int) executionTime);

            // 保存日志
            saveLog(log);

            return result;
        } catch (Exception e) {
            // 记录失败状态
            log.setStatus("failure");
            log.setResponseCode(500);
            log.setErrorMessage(e.getMessage());

            // 记录执行时间
            long executionTime = System.currentTimeMillis() - startTime;
            log.setExecutionTime((int) executionTime);

            // 保存日志
            saveLog(log);

            throw e;
        }
    }

    /**
     * 填充基本信息
     */
    private void fillBasicInfo(AuditOperationLog log, AuditOperation auditOperation,
                               ProceedingJoinPoint joinPoint, Method method) throws Exception {
        // 获取当前用户
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.getPrincipal() != null) {
            Object principal = authentication.getPrincipal();
            // TODO: 根据实际用户类提取 ID 和名称
            log.setOperatorId(1);
            log.setOperatorName(authentication.getName());
        }

        // 设置操作信息
        log.setOperationModule(auditOperation.module());
        log.setOperationType(auditOperation.type());
        log.setOperationDescription(auditOperation.description());

        // 获取请求信息
        HttpServletRequest request = ((ServletRequestAttributes) RequestContextHolder
                .currentRequestAttributes()).getRequest();
        log.setRequestUrl(request.getRequestURI());
        log.setRequestMethod(request.getMethod());
        log.setIpAddress(getClientIp(request));

        // 解析 User-Agent
        String userAgent = request.getHeader("User-Agent");
        log.setUserAgent(userAgent);

        // 记录请求参数
        if (auditOperation.recordParams()) {
            Map<String, Object> params = new HashMap<>();
            Object[] args = joinPoint.getArgs();
            String[] paramNames = ((MethodSignature) joinPoint.getSignature()).getParameterNames();
            if (paramNames != null && args != null) {
                for (int i = 0; i < args.length; i++) {
                    params.put(paramNames[i], args[i]);
                }
            }
            log.setRequestParams(objectMapper.writeValueAsString(params));
        }

        // 设置时间
        log.setCreatedAt(LocalDateTime.now());
    }

    /**
     * 获取客户端 IP
     */
    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("x-forwarded-for");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip;
    }

    /**
     * 保存日志（异步）
     */
    private void saveLog(AuditOperationLog log) {
        try {
            if (auditOperationLogService != null) {
                auditOperationLogService.logOperation(log);
            }
        } catch (Exception e) {
            logger.error("保存操作日志失败：{}", e.getMessage(), e);
        }
    }
}
