package com.petshop.dto.oa;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 审批节点 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批节点 DTO")
public class ApprovalNodeDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "审批流程 ID")
    private Integer approvalId;

    @Schema(description = "节点名称")
    private String nodeName;

    @Schema(description = "节点顺序")
    private Integer nodeOrder;

    @Schema(description = "审批人 ID")
    private Integer approverId;

    @Schema(description = "审批人姓名")
    private String approverName;

    @Schema(description = "审批角色")
    private String approverRole;

    @Schema(description = "是否已审批")
    private Boolean isApproved;

    @Schema(description = "审批意见")
    private String opinion;

    @Schema(description = "审批时间")
    private LocalDateTime approvedAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
