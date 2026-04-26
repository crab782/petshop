package com.petshop.dto.oa;

import com.petshop.enums.ApprovalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 审批记录 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批记录 DTO")
public class ApprovalRecordDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "审批流程 ID")
    private Integer approvalId;

    @Schema(description = "审批节点 ID")
    private Integer nodeId;

    @Schema(description = "审批人 ID")
    private Integer approverId;

    @Schema(description = "审批人姓名")
    private String approverName;

    @Schema(description = "审批操作")
    private String action;

    @Schema(description = "审批意见")
    private String opinion;

    @Schema(description = "审批状态")
    private ApprovalStatus status;

    @Schema(description = "审批时间")
    private LocalDateTime approvedAt;

    @Schema(description = "IP 地址")
    private String ipAddress;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
