package com.petshop.dto.oa;

import com.petshop.enums.ApprovalStatus;
import com.petshop.enums.ApprovalType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 审批流程 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批流程 DTO")
public class ApprovalDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "审批单号")
    private String approvalNo;

    @Schema(description = "审批类型")
    private ApprovalType type;

    @Schema(description = "申请人 ID")
    private Integer applicantId;

    @Schema(description = "申请人姓名")
    private String applicantName;

    @Schema(description = "申请部门")
    private String department;

    @Schema(description = "申请原因")
    private String reason;

    @Schema(description = "附件 URL")
    private String attachmentUrls;

    @Schema(description = "当前审批节点 ID")
    private Integer currentNodeId;

    @Schema(description = "审批状态")
    private ApprovalStatus status;

    @Schema(description = "紧急程度")
    private Integer urgencyLevel;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "完成时间")
    private LocalDateTime finishedAt;

    @Schema(description = "审批节点列表")
    private List<ApprovalNodeDTO> nodes;

    @Schema(description = "审批记录列表")
    private List<ApprovalRecordDTO> records;
}
