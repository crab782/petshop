package com.petshop.utils;

import com.petshop.constants.ExceptionConstants;
import com.petshop.entity.exception.ExceptionLevel;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionType;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

/**
 * 异常处理工具类
 * 提供异常相关的通用工具方法
 */
public class ExceptionUtils {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(ExceptionUtils.class);
    
    private ExceptionUtils() {
        throw new IllegalStateException("Utility class");
    }
    
    /**
     * 日期时间格式化器
     */
    private static final DateTimeFormatter DATE_TIME_FORMATTER = 
            DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    
    /**
     * 生成异常编号
     * 格式：EX + 年月日时分秒 + 8 位随机数
     */
    public static String generateExceptionNo() {
        String timestamp = LocalDateTime.now().format(DATE_TIME_FORMATTER);
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "EX" + timestamp + random;
    }
    
    /**
     * 生成审计日志编号
     * 格式：AL + 年月日时分秒 + 8 位随机数
     */
    public static String generateAuditLogNo() {
        String timestamp = LocalDateTime.now().format(DATE_TIME_FORMATTER);
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "AL" + timestamp + random;
    }
    
    /**
     * 生成规则编号
     * 格式：ER + 年月日时分秒 + 6 位随机数
     */
    public static String generateRuleNo() {
        String timestamp = LocalDateTime.now().format(DATE_TIME_FORMATTER);
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "ER" + timestamp + random;
    }
    
    /**
     * 获取异常等级
     * 根据异常类型自动判断异常等级
     */
    public static ExceptionLevel determineExceptionLevel(ExceptionType exceptionType) {
        if (exceptionType == null) {
            return ExceptionLevel.INFO;
        }
        
        switch (exceptionType) {
            case SYSTEM_CRASH:
            case SYSTEM_DATA_LOSS:
            case PAYMENT_FAILED:
            case ORDER_PAY:
                return ExceptionLevel.CRITICAL;
            
            case ORDER_CREATE:
            case ORDER_DELIVERY:
            case SERVICE_QUALITY:
            case PRODUCT_QUALITY:
            case PRODUCT_EXPIRED:
            case SYSTEM_DATABASE:
                return ExceptionLevel.ERROR;
            
            case ORDER_RECEIVE:
            case SERVICE_STAFF_LEAVE:
            case PRODUCT_NEAR_EXPIRY:
            case SYSTEM_TIMEOUT:
            case LOGISTICS_DELAY:
                return ExceptionLevel.WARNING;
            
            default:
                return ExceptionLevel.INFO;
        }
    }
    
    /**
     * 获取异常等级
     * 根据异常类型码自动判断异常等级
     */
    public static ExceptionLevel determineExceptionLevel(Integer exceptionTypeCode) {
        ExceptionType exceptionType = ExceptionType.valueOfCode(exceptionTypeCode);
        return determineExceptionLevel(exceptionType);
    }
    
    /**
     * 获取异常等级
     * 根据异常类名判断异常等级
     */
    public static ExceptionLevel determineExceptionLevel(Class<?> exceptionClass) {
        String className = exceptionClass.getSimpleName();
        
        if (className.contains("Critical") || className.contains("Fatal")) {
            return ExceptionLevel.CRITICAL;
        } else if (className.contains("Error") || className.contains("Exception")) {
            return ExceptionLevel.ERROR;
        } else if (className.contains("Warning")) {
            return ExceptionLevel.WARNING;
        } else {
            return ExceptionLevel.INFO;
        }
    }
    
    /**
     * 将异常堆栈转换为字符串
     */
    public static String getStackTraceAsString(Throwable throwable) {
        if (throwable == null) {
            return null;
        }
        
        StringWriter stringWriter = new StringWriter();
        PrintWriter printWriter = new PrintWriter(stringWriter);
        throwable.printStackTrace(printWriter);
        printWriter.close();
        
        return stringWriter.toString();
    }
    
    /**
     * 获取异常摘要（前 500 个字符）
     */
    public static String getExceptionSummary(Throwable throwable) {
        if (throwable == null) {
            return null;
        }
        
        String message = throwable.getMessage();
        if (message == null) {
            message = throwable.getClass().getName();
        }
        
        if (message.length() > 500) {
            return message.substring(0, 500) + "...";
        }
        
        return message;
    }
    
    /**
     * 获取请求的 IP 地址
     */
    public static String getClientIp() {
        try {
            ServletRequestAttributes attributes = 
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes == null) {
                return "unknown";
            }
            
            HttpServletRequest request = attributes.getRequest();
            
            String ip = request.getHeader("X-Forwarded-For");
            if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                ip = request.getHeader("X-Real-IP");
            }
            if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                ip = request.getHeader("Proxy-Client-IP");
            }
            if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                ip = request.getHeader("WL-Proxy-Client-IP");
            }
            if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
                ip = request.getRemoteAddr();
            }
            
            // 如果是多个 IP，取第一个
            if (ip != null && ip.contains(",")) {
                ip = ip.split(",")[0];
            }
            
            return ip;
        } catch (Exception e) {
            log.error("获取客户端 IP 失败", e);
            return "unknown";
        }
    }
    
    /**
     * 获取 User-Agent
     */
    public static String getUserAgent() {
        try {
            ServletRequestAttributes attributes = 
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes == null) {
                return "unknown";
            }
            
            HttpServletRequest request = attributes.getRequest();
            return request.getHeader("User-Agent");
        } catch (Exception e) {
            log.error("获取 User-Agent 失败", e);
            return "unknown";
        }
    }
    
    /**
     * 获取请求 URL
     */
    public static String getRequestUrl() {
        try {
            ServletRequestAttributes attributes = 
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes == null) {
                return "unknown";
            }
            
            HttpServletRequest request = attributes.getRequest();
            return request.getRequestURL().toString();
        } catch (Exception e) {
            log.error("获取请求 URL 失败", e);
            return "unknown";
        }
    }
    
    /**
     * 获取请求方法
     */
    public static String getRequestMethod() {
        try {
            ServletRequestAttributes attributes = 
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes == null) {
                return "unknown";
            }
            
            HttpServletRequest request = attributes.getRequest();
            return request.getMethod();
        } catch (Exception e) {
            log.error("获取请求方法失败", e);
            return "unknown";
        }
    }
    
    /**
     * 计算响应时间（分钟）
     */
    public static Integer calculateResponseTime(LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime == null || endTime == null) {
            return null;
        }
        
        long minutes = java.time.Duration.between(startTime, endTime).toMinutes();
        return (int) minutes;
    }
    
    /**
     * 判断是否超时
     */
    public static Boolean isOverdue(LocalDateTime startTime, Integer timeoutMinutes) {
        if (startTime == null || timeoutMinutes == null) {
            return false;
        }
        
        LocalDateTime expectedEndTime = startTime.plusMinutes(timeoutMinutes);
        return LocalDateTime.now().isAfter(expectedEndTime);
    }
    
    /**
     * 创建异常记录对象
     */
    public static ExceptionRecord createExceptionRecord(
            ExceptionType exceptionType,
            String title,
            String description,
            Throwable throwable,
            String businessId,
            String businessType,
            Long userId,
            Long merchantId
    ) {
        ExceptionRecord record = new ExceptionRecord();
        record.setExceptionNo(generateExceptionNo());
        record.setExceptionType(exceptionType.getCode());
        record.setExceptionLevel(determineExceptionLevel(exceptionType).getCode());
        record.setExceptionStatus(ExceptionConstants.ExceptionStatus.PENDING);
        record.setTitle(title);
        record.setDescription(description);
        
        if (throwable != null) {
            record.setStackTrace(getStackTraceAsString(throwable));
            record.setLocation(throwable.getStackTrace()[0].toString());
        }
        
        record.setBusinessId(businessId);
        record.setBusinessType(businessType);
        record.setUserId(userId);
        record.setMerchantId(merchantId);
        record.setRequestUrl(getRequestUrl());
        record.setRequestMethod(getRequestMethod());
        record.setUserIp(getClientIp());
        record.setUserAgent(getUserAgent());
        record.setOccurTime(LocalDateTime.now());
        record.setNotified(false);
        record.setAdminNotified(false);
        record.setSource(ExceptionConstants.ExceptionSource.SYSTEM);
        record.setAlertTriggered(false);
        record.setDeleted(0);
        
        return record;
    }
    
    /**
     * 截断字符串到指定长度
     */
    public static String truncateString(String str, int maxLength) {
        if (str == null) {
            return null;
        }
        
        if (str.length() <= maxLength) {
            return str;
        }
        
        return str.substring(0, maxLength) + "...";
    }
    
    /**
     * 判断异常是否需要立即通知管理员
     */
    public static Boolean needAdminNotification(ExceptionLevel level) {
        return level == ExceptionLevel.CRITICAL || level == ExceptionLevel.ERROR;
    }
    
    /**
     * 判断异常是否需要升级
     */
    public static Boolean needEscalation(Integer escalationCount, Integer currentLevel) {
        if (escalationCount == null || currentLevel == null) {
            return false;
        }
        
        // 超过 3 次未解决或已经是严重级别
        return escalationCount >= ExceptionConstants.DEFAULT_ESCALATION_THRESHOLD 
                || currentLevel >= ExceptionLevel.CRITICAL.getCode();
    }
}
