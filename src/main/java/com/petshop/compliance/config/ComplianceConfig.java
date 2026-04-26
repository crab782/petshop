package com.petshop.compliance.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * 合规与监管模块配置类
 * 
 * 用于配置合规模块的相关参数，包括审核流程、数据脱敏、风险评估等
 * 
 * @author Petshop Team
 * @since 2026-04-26
 */
@Data
@Component
@ConfigurationProperties(prefix = "compliance")
public class ComplianceConfig {

    /**
     * 审核流程配置
     */
    private Audit audit = new Audit();

    /**
     * 数据脱敏配置
     */
    private DataMasking dataMasking = new DataMasking();

    /**
     * 风险评估配置
     */
    private RiskAssessment riskAssessment = new RiskAssessment();

    /**
     * 资质管理配置
     */
    private Qualification qualification = new Qualification();

    /**
     * 审核流程配置类
     */
    @Data
    public static class Audit {
        /**
         * 是否启用二级审核
         */
        private boolean enableTwoLevelAudit = true;

        /**
         * 初审自动通过时间（小时），超过该时间未处理则自动通过
         */
        private int autoApproveHours = 48;

        /**
         * 审核超时提醒时间（小时）
         */
        private int reminderHours = 24;

        /**
         * 最大审核次数限制
         */
        private int maxAuditAttempts = 3;
    }

    /**
     * 数据脱敏配置类
     */
    @Data
    public static class DataMasking {
        /**
         * 是否启用数据脱敏
         */
        private boolean enabled = true;

        /**
         * 手机号脱敏规则：前保留位数 + 中间隐藏 + 后保留位数
         */
        private int phonePrefix = 3;
        private int phoneSuffix = 4;

        /**
         * 身份证号脱敏规则
         */
        private int idCardPrefix = 6;
        private int idCardSuffix = 4;

        /**
         * 邮箱脱敏规则：@前保留位数
         */
        private int emailPrefix = 3;

        /**
         * 地址脱敏规则：保留到区县级，详细隐藏
         */
        private boolean maskDetailAddress = true;
    }

    /**
     * 风险评估配置类
     */
    @Data
    public static class RiskAssessment {
        /**
         * 是否启用自动风险评估
         */
        private boolean autoAssessment = true;

        /**
         * 高风险阈值（分数）
         */
        private int highRiskThreshold = 80;

        /**
         * 中风险阈值（分数）
         */
        private int mediumRiskThreshold = 50;

        /**
         * 风险评估过期天数
         */
        private int assessmentExpiryDays = 30;

        /**
         * 高风险自动冻结账号
         */
        private boolean autoFreezeHighRisk = false;
    }

    /**
     * 资质管理配置类
     */
    @Data
    public static class Qualification {
        /**
         * 资质到期提醒天数
         */
        private int expiryReminderDays = 30;

        /**
         * 资质过期自动下架
         */
        private boolean autoUnlinkExpired = true;

        /**
         * 资质宽限期天数
         */
        private int gracePeriodDays = 7;

        /**
         * 必须上传的资质类型列表
         */
        private String[] requiredTypes = {"BUSINESS_LICENSE", "VETERINARY"};
    }

    /**
     * 获取审核配置
     *
     * @return 审核配置对象
     */
    public Audit getAudit() {
        return audit;
    }

    /**
     * 获取数据脱敏配置
     *
     * @return 数据脱敏配置对象
     */
    public DataMasking getDataMasking() {
        return dataMasking;
    }

    /**
     * 获取风险评估配置
     *
     * @return 风险评估配置对象
     */
    public RiskAssessment getRiskAssessment() {
        return riskAssessment;
    }

    /**
     * 获取资质管理配置
     *
     * @return 资质管理配置对象
     */
    public Qualification getQualification() {
        return qualification;
    }
}
