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
 * 交易预警 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "交易预警信息")
public class TransactionWarningDTO {

    @Schema(description = "预警 ID")
    private Long id;

    @Schema(description = "预警类型：largeAmount-大额交易，frequent-频繁交易，abnormal-异常交易，blacklist-黑名单交易")
    private String warningType;

    @Schema(description = "预警级别：low-低级，medium-中级，high-高级，critical-紧急")
    private String warningLevel;

    @Schema(description = "关联用户 ID")
    private Long userId;

    @Schema(description = "关联商家 ID")
    private Long merchantId;

    @Schema(description = "关联订单 ID")
    private Long orderId;

    @Schema(description = "预警内容")
    private String warningContent;

    @Schema(description = "触发规则 ID")
    private Long ruleId;

    @Schema(description = "触发规则名称")
    private String ruleName;

    @Schema(description = "风险分数（0-100）")
    private Integer riskScore;

    @Schema(description = "处理状态：pending-待处理，processing-处理中，resolved-已解决，falseAlarm-误报")
    private String processStatus;

    @Schema(description = "处理人 ID")
    private Long processorId;

    @Schema(description = "处理时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime processTime;

    @Schema(description = "处理说明")
    private String processNote;

    @Schema(description = "是否已通知")
    private Boolean notified;

    @Schema(description = "通知时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime notifyTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    /**
     * 预警详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class WarningDetail {
        @Schema(description = "预警触发原因")
        private String triggerReason;

        @Schema(description = "预警描述")
        private String description;

        @Schema(description = "建议处理措施")
        private String suggestedAction;

        @Schema(description = "相关数据")
        private String relatedData;
    }
}
