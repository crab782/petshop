package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 交易风险 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "交易风险信息")
public class TransactionRiskDTO {

    @Schema(description = "交易 ID")
    private Long transactionId;

    @Schema(description = "交易类型：appointment-预约订单，product-商品订单")
    private String transactionType;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "商家 ID")
    private Long merchantId;

    @Schema(description = "交易金额")
    private BigDecimal amount;

    @Schema(description = "风险等级：low-低风险，medium-中风险，high-高风险")
    private String riskLevel;

    @Schema(description = "风险类型：brush_order-刷单，fraud-欺诈，chargeback-拒付")
    private String riskType;

    @Schema(description = "风险评分（0-100）")
    private Integer riskScore;

    @Schema(description = "风险标签列表")
    private String riskTags;

    @Schema(description = "风险描述")
    private String riskDescription;

    @Schema(description = "处理状态：pending-待处理，processing-处理中，completed-已处理，ignored-已忽略")
    private String processStatus;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 风险信息嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class RiskInfo {
        @Schema(description = "风险类型")
        private String riskType;

        @Schema(description = "风险描述")
        private String description;

        @Schema(description = "风险证据")
        private String evidence;

        @Schema(description = "风险等级")
        private String level;
    }
}
