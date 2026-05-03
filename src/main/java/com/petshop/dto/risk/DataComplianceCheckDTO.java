package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 数据合规检查 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "数据合规检查信息")
public class DataComplianceCheckDTO {

    @Schema(description = "检查记录 ID")
    private Long id;

    @Schema(description = "检查类型：privacy-隐私合规，security-安全合规，retention-存储合规，usage-使用合规")
    private String checkType;

    @Schema(description = "检查对象类型：user-用户，merchant-商家，order-订单，system-系统")
    private String targetType;

    @Schema(description = "检查对象 ID")
    private Long targetId;

    @Schema(description = "检查项名称")
    private String checkItem;

    @Schema(description = "检查规则 ID")
    private Long checkRuleId;

    @Schema(description = "检查结果：pass-通过，fail-失败，warning-警告")
    private String checkResult;

    @Schema(description = "风险等级：none-无风险，low-低风险，medium-中风险，high-高风险")
    private String riskLevel;

    @Schema(description = "问题描述")
    private String issueDescription;

    @Schema(description = "整改建议")
    private String remediationSuggestion;

    @Schema(description = "整改状态：pending-待整改，processing-整改中，completed-已完成，ignored-已忽略")
    private String remediationStatus;

    @Schema(description = "整改负责人 ID")
    private Long responsiblePersonId;

    @Schema(description = "整改期限")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime remediationDeadline;

    @Schema(description = "整改完成时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime remediationCompleteTime;

    @Schema(description = "整改说明")
    private String remediationNote;

    @Schema(description = "检查人 ID")
    private Long inspectorId;

    @Schema(description = "检查时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime checkTime;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updateTime;

    @Schema(description = "是否合规")
    private Boolean isCompliant;

    @Schema(description = "数据类型")
    private String dataType;

    /**
     * 检查详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CheckDetail {
        @Schema(description = "检查依据")
        private String checkBasis;

        @Schema(description = "检查方法")
        private String checkMethod;

        @Schema(description = "检查数据样本")
        private String dataSample;

        @Schema(description = "检查备注")
        private String remarks;
    }
}
