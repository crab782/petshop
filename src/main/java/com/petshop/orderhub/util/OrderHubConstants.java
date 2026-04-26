package com.petshop.orderhub.util;

/**
 * 订单支付中心常量类
 */
public final class OrderHubConstants {

    private OrderHubConstants() {
        throw new IllegalStateException("Constants class");
    }

    /**
     * 订单号前缀
     */
    public static final class OrderPrefix {
        public static final String APPOINTMENT = "AP";
        public static final String PRODUCT = "PR";
        public static final String MIXED = "MX";
        
        private OrderPrefix() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 支付方式
     */
    public static final class PaymentMethod {
        public static final String WECHAT = "WECHAT";
        public static final String ALIPAY = "ALIPAY";
        public static final String BANK_CARD = "BANK_CARD";
        public static final String BALANCE = "BALANCE";
        public static final String POINTS = "POINTS";
        public static final String MIXED = "MIXED";
        
        private PaymentMethod() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 分账相关常量
     */
    public static final class Distribution {
        public static final double DEFAULT_PLATFORM_PERCENTAGE = 5.0;
        public static final double MINIMUM_PLATFORM_FEE = 1.0;
        public static final double MAXIMUM_PLATFORM_FEE = 500.0;
        public static final String BATCH_NO_PREFIX = "DIST";
        public static final int DEFAULT_RULE_PRIORITY = 100;
        
        private Distribution() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 退款相关常量
     */
    public static final class Refund {
        public static final String REFUND_NO_PREFIX = "RF";
        public static final double MAX_AUTO_APPROVAL_AMOUNT = 100.0;
        
        public static final class ReasonType {
            public static final String QUALITY = "QUALITY";
            public static final String NOT_RECEIVED = "NOT_RECEIVED";
            public static final String NOT_AS_DESCRIBED = "NOT_AS_DESCRIBED";
            public static final String OTHER = "OTHER";
            
            private ReasonType() {
                throw new IllegalStateException("Constants class");
            }
        }
        
        private Refund() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 发票相关常量
     */
    public static final class Invoice {
        public static final String APPLICATION_NO_PREFIX = "INV";
        
        public static final class TitleType {
            public static final String PERSONAL = "PERSONAL";
            public static final String COMPANY = "COMPANY";
            
            private TitleType() {
                throw new IllegalStateException("Constants class");
            }
        }
        
        private Invoice() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 交易类型
     */
    public static final class TransactionType {
        public static final String FREEZE = "FREEZE";
        public static final String RELEASE = "RELEASE";
        public static final String DISTRIBUTION = "DISTRIBUTION";
        public static final String REFUND = "REFUND";
        
        private TransactionType() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 分账方类型
     */
    public static final class RecipientType {
        public static final String MERCHANT = "MERCHANT";
        public static final String PLATFORM = "PLATFORM";
        public static final String TECHNICIAN = "TECHNICIAN";
        
        private RecipientType() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 操作人类型
     */
    public static final class OperatorType {
        public static final String USER = "USER";
        public static final String MERCHANT = "MERCHANT";
        public static final String PLATFORM = "PLATFORM";
        public static final String SYSTEM = "SYSTEM";
        
        private OperatorType() {
            throw new IllegalStateException("Constants class");
        }
    }

    /**
     * 订单超时时间 (分钟)
     */
    public static final int ORDER_PAYMENT_TIMEOUT_MINUTES = 30;

    /**
     * 默认每页记录数
     */
    public static final int DEFAULT_PAGE_SIZE = 20;

    /**
     * 最大每页记录数
     */
    public static final int MAX_PAGE_SIZE = 100;
}
