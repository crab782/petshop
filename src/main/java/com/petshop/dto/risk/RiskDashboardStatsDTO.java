package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 风控首页统计 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "风控首页统计信息")
public class RiskDashboardStatsDTO {

    @Schema(description = "统计时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime statsTime;

    @Schema(description = "统计时间范围：today-今日，week-本周，month-本月，year-本年")
    private String timeRange;

    @Schema(description = "总体风险评分（0-100）")
    private Integer overallRiskScore;

    @Schema(description = "总体风险等级：low-低风险，medium-中风险，high-高风险")
    private String overallRiskLevel;

    @Schema(description = "交易风控统计")
    private TransactionRiskStats transactionStats;

    @Schema(description = "内容风控统计")
    private ContentRiskStats contentStats;

    @Schema(description = "资质风控统计")
    private QualificationRiskStats qualificationStats;

    @Schema(description = "数据风控统计")
    private DataRiskStats dataStats;

    @Schema(description = "安全风控统计")
    private SecurityRiskStats securityStats;

    @Schema(description = "待处理事项数量")
    private PendingItems pendingItems;

    @Schema(description = "风险趋势列表")
    private List<RiskTrendItem> riskTrends;

    /**
     * 交易风险统计
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class TransactionRiskStats {
        @Schema(description = "交易风险总数")
        private Integer totalCount;

        @Schema(description = "高风险交易数")
        private Integer highRiskCount;

        @Schema(description = "刷单检测数")
        private Integer brushOrderCount;

        @Schema(description = "恶意订单数")
        private Integer maliciousOrderCount;

        @Schema(description = "交易预警数")
        private Integer warningCount;
    }

    /**
     * 内容风险统计
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ContentRiskStats {
        @Schema(description = "内容审核总数")
        private Integer totalCount;

        @Schema(description = "待审核数")
        private Integer pendingCount;

        @Schema(description = "违规内容数")
        private Integer violationCount;

        @Schema(description = "敏感词命中数")
        private Integer sensitiveWordCount;

        @Schema(description = "内容举报数")
        private Integer reportCount;
    }

    /**
     * 资质风险统计
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class QualificationRiskStats {
        @Schema(description = "资质总数")
        private Integer totalCount;

        @Schema(description = "待审核数")
        private Integer pendingCount;

        @Schema(description = "即将到期数")
        private Integer expiringCount;

        @Schema(description = "已过期数")
        private Integer expiredCount;

        @Schema(description = "虚假资质数")
        private Integer fakeCount;
    }

    /**
     * 数据风险统计
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DataRiskStats {
        @Schema(description = "数据访问总数")
        private Integer accessCount;

        @Schema(description = "异常访问数")
        private Integer anomalyCount;

        @Schema(description = "导出审计数")
        private Integer exportAuditCount;

        @Schema(description = "合规检查数")
        private Integer complianceCheckCount;
    }

    /**
     * 安全风险统计
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SecurityRiskStats {
        @Schema(description = "安全事件总数")
        private Integer eventCount;

        @Schema(description = "攻击事件数")
        private Integer attackCount;

        @Schema(description = "漏洞总数")
        private Integer vulnerabilityCount;

        @Schema(description = "高危漏洞数")
        private Integer highRiskVulnerabilityCount;

        @Schema(description = "异常登录数")
        private Integer abnormalLoginCount;
    }

    /**
     * 待处理事项
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PendingItems {
        @Schema(description = "待审核交易风险数")
        private Integer pendingTransactionRisk;

        @Schema(description = "待审核内容数")
        private Integer pendingContent;

        @Schema(description = "待审核资质数")
        private Integer pendingQualification;

        @Schema(description = "待处理安全事件数")
        private Integer pendingSecurityEvent;

        @Schema(description = "待修复漏洞数")
        private Integer pendingVulnerability;
    }

    /**
     * 风险趋势项
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RiskTrendItem {
        @Schema(description = "日期")
        private String date;

        @Schema(description = "风险数量")
        private Integer riskCount;

        @Schema(description = "高风险数量")
        private Integer highRiskCount;
    }
}
