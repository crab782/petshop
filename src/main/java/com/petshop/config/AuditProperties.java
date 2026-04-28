package com.petshop.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

/**
 * 审计配置类
 */
@Data
@Component
@ConfigurationProperties(prefix = "audit")
public class AuditProperties {

    /**
     * 是否启用审计日志
     */
    private boolean enabled = true;

    /**
     * 操作日志配置
     */
    private OperationLog operationLog = new OperationLog();

    /**
     * 登录日志配置
     */
    private LoginLog loginLog = new LoginLog();

    /**
     * API 日志配置
     */
    private ApiLog apiLog = new ApiLog();

    /**
     * 安全告警配置
     */
    private SecurityAlert securityAlert = new SecurityAlert();

    /**
     * IP 黑名单配置
     */
    private IpBlacklist ipBlacklist = new IpBlacklist();

    /**
     * 限流配置
     */
    private RateLimit rateLimit = new RateLimit();

    @Data
    public static class OperationLog {
        /**
         * 是否启用操作日志
         */
        private boolean enabled = true;

        /**
         * 需要记录日志的模块列表
         */
        private List<String> modules = new ArrayList<>();

        /**
         * 日志保留天数
         */
        private int retentionDays = 180;

        /**
         * 是否异步记录
         */
        private boolean async = true;

        /**
         * 是否记录请求参数
         */
        private boolean logRequestParams = true;

        /**
         * 是否记录响应数据
         */
        private boolean logResponseData = false;

        /**
         * 是否记录数据变更
         */
        private boolean logDataDiff = true;
    }

    @Data
    public static class LoginLog {
        /**
         * 是否启用登录日志
         */
        private boolean enabled = true;

        /**
         * 日志保留天数
         */
        private int retentionDays = 90;

        /**
         * 是否记录登录地点
         */
        private boolean logLocation = true;

        /**
         * 是否记录设备信息
         */
        private boolean logDevice = true;

        /**
         * 异常登录检测
         */
        private boolean detectAbnormal = true;

        /**
         * 异常登录阈值（分钟内的尝试次数）
         */
        private int abnormalThreshold = 5;

        /**
         * 异常登录时间窗口（分钟）
         */
        private int abnormalTimeWindow = 10;
    }

    @Data
    public static class ApiLog {
        /**
         * 是否启用 API 日志
         */
        private boolean enabled = true;

        /**
         * 日志保留天数
         */
        private int retentionDays = 30;

        /**
         * 慢查询阈值（毫秒）
         */
        private int slowQueryThreshold = 1000;

        /**
         * 是否记录请求体
         */
        private boolean logRequestBody = false;

        /**
         * 是否记录响应体
         */
        private boolean logResponseBody = false;

        /**
         * 忽略的路径列表
         */
        private List<String> ignorePaths = new ArrayList<>();

        /**
         * 最大日志长度
         */
        private int maxLogLength = 5000;
    }

    @Data
    public static class SecurityAlert {
        /**
         * 是否启用安全告警
         */
        private boolean enabled = true;

        /**
         * 告警级别：LOW, MEDIUM, HIGH, CRITICAL
         */
        private List<String> alertLevels = new ArrayList<>();

        /**
         * 是否邮件通知
         */
        private boolean emailNotification = true;

        /**
         * 是否短信通知
         */
        private boolean smsNotification = false;

        /**
         * 自动处理告警
         */
        private boolean autoHandle = false;

        /**
         * 告警处理超时时间
         */
        private Duration handleTimeout = Duration.ofHours(24);
    }

    @Data
    public static class IpBlacklist {
        /**
         * 是否启用 IP 黑名单
         */
        private boolean enabled = true;

        /**
         * 默认封禁时长（小时）
         */
        private int defaultBanDuration = 24;

        /**
         * 永久封禁阈值（触发次数）
         */
        private int permanentBanThreshold = 10;

        /**
         * 自动解封检查间隔（分钟）
         */
        private int autoUncheckInterval = 60;

        /**
         * 初始黑名单 IP 列表
         */
        private List<String> initialBlacklist = new ArrayList<>();
    }

    @Data
    public static class RateLimit {
        /**
         * 是否启用限流
         */
        private boolean enabled = true;

        /**
         * 限流算法：TOKEN_BUCKET, SLIDING_WINDOW, FIXED_WINDOW
         */
        private String algorithm = "SLIDING_WINDOW";

        /**
         * 默认每秒请求数
         */
        private int defaultRequestsPerSecond = 100;

        /**
         * 默认突发请求数
         */
        private int defaultBurstSize = 200;

        /**
         * 是否按 IP 限流
         */
        private boolean limitByIp = true;

        /**
         * 是否按用户限流
         */
        private boolean limitByUser = true;

        /**
         * 是否按接口限流
         */
        private boolean limitByApi = true;

        /**
         * 限流超时时间（毫秒）
         */
        private int timeoutMs = 5000;
    }
}
