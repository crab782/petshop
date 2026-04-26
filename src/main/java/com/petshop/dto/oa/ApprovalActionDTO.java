package com.petshop.dto.oa;

import com.petshop.enums.ApprovalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * 审批操作 DTO（用于审批操作请求）
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批操作 DTO")
public class ApprovalActionDTO {

    @Schema(description = "审批流程实例 ID")
    @NotNull(message = "审批流程实例 ID 不能为空")
    private Integer approvalId;

    @Schema(description = "审批节点 ID")
    @NotNull(message = "审批节点 ID 不能为空")
    private Integer nodeId;

    @Schema(description = "审批操作（APPROVE-通过 REJECT-拒绝 TRANSFER-转交 WITHDRAW-撤回）")
    @NotBlank(message = "审批操作不能为空")
    private String action;

    @Schema(description = "审批意见")
    private String opinion;

    @Schema(description = "审批状态")
    @NotNull(message = "审批状态不能为空")
    private ApprovalStatus status;

    @Schema(description = "转交人 ID（转交操作时使用）")
    private Integer transferToId;

    @Schema(description = "转交人姓名（转交操作时使用）")
    private String transferToName;

    @Schema(description = "转交原因")
    private String transferReason;

    @Schema(description = "附件 URL（如有）")
    private String attachmentUrl;

    @Schema(description = "IP 地址")
    private String ipAddress;

    @Schema(description = "操作人 ID")
    private Integer operatorId;

    @Schema(description = "操作人姓名")
    private String operatorName;
}
