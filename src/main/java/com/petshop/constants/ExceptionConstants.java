package com.petshop.constants;

/**
 * 异常处理相关常量
 */
public class ExceptionConstants {
    
    private ExceptionConstants() {
        throw new IllegalStateException("Constant class");
    }
    
    /**
     * 异常状态常量
     */
    public static class ExceptionStatus {
        public static final String PENDING = "PENDING";
        public static final String PROCESSING = "PROCESSING";
        public static final String RESOLVED = "RESOLVED";
        public static final String CLOSED = "CLOSED";
        public static final String ESCALATED = "ESCALATED";
        
        private ExceptionStatus() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 异常来源常量
     */
    public static class ExceptionSource {
        public static final String SYSTEM = "SYSTEM";
        public static final String USER = "USER";
        public static final String MERCHANT = "MERCHANT";
        public static final String STAFF = "STAFF";
        public static final String ADMIN = "ADMIN";
        
        private ExceptionSource() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 异常影响范围常量
     */
    public static class ImpactScope {
        public static final String SINGLE = "SINGLE";
        public static final String MULTIPLE = "MULTIPLE";
        public static final String ALL = "ALL";
        public static final String SYSTEM = "SYSTEM";
        
        private ImpactScope() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 补偿类型常量
     */
    public static class CompensationType {
        public static final String NONE = "NONE";
        public static final String COUPON = "COUPON";
        public static final String REFUND = "REFUND";
        public static final String POINTS = "POINTS";
        public static final String CASH = "CASH";
        public static final String OTHER = "OTHER";
        
        private CompensationType() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 业务类型常量
     */
    public static class BusinessType {
        public static final String ORDER = "order";
        public static final String SERVICE = "service";
        public static final String PRODUCT = "product";
        public static final String PAYMENT = "payment";
        public static final String LOGISTICS = "logistics";
        public static final String USER = "user";
        public static final String MERCHANT = "merchant";
        public static final String SYSTEM = "system";
        
        private BusinessType() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 操作类型常量
     */
    public static class OperationType {
        public static final String CREATE = "CREATE";
        public static final String UPDATE = "UPDATE";
        public static final String DELETE = "DELETE";
        public static final String ASSIGN = "ASSIGN";
        public static final String PROCESS = "PROCESS";
        public static final String ESCALATE = "ESCALATE";
        public static final String RESOLVE = "RESOLVE";
        public static final String CLOSE = "CLOSE";
        public static final String COMMENT = "COMMENT";
        public static final String NOTIFY = "NOTIFY";
        public static final String COMPENSATE = "COMPENSATE";
        
        private OperationType() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 操作人角色常量
     */
    public static class OperatorRole {
        public static final String USER = "USER";
        public static final String MERCHANT = "MERCHANT";
        public static final String STAFF = "STAFF";
        public static final String ADMIN = "ADMIN";
        public static final String SYSTEM = "SYSTEM";
        
        private OperatorRole() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 规则类型常量
     */
    public static class RuleType {
        public static final String AUTO = "AUTO";
        public static final String MANUAL = "MANUAL";
        public static final String MIXED = "MIXED";
        
        private RuleType() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 规则状态常量
     */
    public static class RuleStatus {
        public static final String ACTIVE = "ACTIVE";
        public static final String INACTIVE = "INACTIVE";
        public static final String DRAFT = "DRAFT";
        public static final String DEPRECATED = "DEPRECATED";
        
        private RuleStatus() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 通知类型常量
     */
    public static class NotificationType {
        public static final String EMAIL = "EMAIL";
        public static final String SMS = "SMS";
        public static final String PUSH = "PUSH";
        public static final String STATION_LETTER = "STATION_LETTER";
        public static final String WECHAT = "WECHAT";
        
        private NotificationType() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 审计操作常量
     */
    public static class AuditOperation {
        public static final String CREATE = "CREATE";
        public static final String UPDATE = "UPDATE";
        public static final String DELETE = "DELETE";
        public static final String ASSIGN = "ASSIGN";
        public static final String ESCALATE = "ESCALATE";
        public static final String RESOLVE = "RESOLVE";
        public static final String CLOSE = "CLOSE";
        public static final String NOTIFY = "NOTIFY";
        public static final String COMPENSATE = "COMPENSATE";
        public static final String EXPORT = "EXPORT";
        public static final String IMPORT = "IMPORT";
        public static final String APPROVE = "APPROVE";
        public static final String REJECT = "REJECT";
        
        private AuditOperation() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 风险等级常量
     */
    public static class RiskLevel {
        public static final String LOW = "LOW";
        public static final String MEDIUM = "MEDIUM";
        public static final String HIGH = "HIGH";
        public static final String CRITICAL = "CRITICAL";
        
        private RiskLevel() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 审批状态常量
     */
    public static class ApprovalStatus {
        public static final String PENDING = "PENDING";
        public static final String APPROVED = "APPROVED";
        public static final String REJECTED = "REJECTED";
        
        private ApprovalStatus() {
            throw new IllegalStateException("Constant class");
        }
    }
    
    /**
     * 默认超时时间（分钟）
     */
    public static final int DEFAULT_TIMEOUT_MINUTES = 30;
    
    /**
     * 默认预期解决时间（分钟）
     */
    public static final int DEFAULT_EXPECTED_RESOLVE_MINUTES = 120;
    
    /**
     * 默认升级次数阈值
     */
    public static final int DEFAULT_ESCALATION_THRESHOLD = 3;
    
    /**
     * 默认每页记录数
     */
    public static final int DEFAULT_PAGE_SIZE = 20;
    
    /**
     * 最大每页记录数
     */
    public static final int MAX_PAGE_SIZE = 100;
}
