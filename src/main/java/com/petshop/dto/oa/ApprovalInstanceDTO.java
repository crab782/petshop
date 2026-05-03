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
 * 审批流程实例 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "审批流程实例 DTO")
public class ApprovalInstanceDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "审批单号")
    private String approvalNo;

    @Schema(description = "审批流程 ID")
    private Integer processId;

    @Schema(description = "审批流程名称")
    private String processName;

    @Schema(description = "审批类型")
    private ApprovalType type;

    @Schema(description = "申请人 ID")
    private Integer applicantId;

    @Schema(description = "申请人姓名")
    private String applicantName;

    @Schema(description = "申请部门")
    private String department;

    @Schema(description = "申请岗位")
    private String position;

    @Schema(description = "申请标题")
    private String title;

    @Schema(description = "申请原因/详情")
    private String reason;

    @Schema(description = "附件 URL 列表（逗号分隔）")
    private String attachmentUrls;

    @Schema(description = "当前审批节点 ID")
    private Integer currentNodeId;

    @Schema(description = "当前审批节点名称")
    private String currentNodeName;

    @Schema(description = "当前审批人 ID")
    private Integer currentApproverId;

    @Schema(description = "当前审批人姓名")
    private String currentApproverName;

    @Schema(description = "审批状态")
    private ApprovalStatus status;

    @Schema(description = "紧急程度（1-普通 2-紧急 3-非常紧急）")
    @Builder.Default
    private Integer urgencyLevel = 1;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "审批节点列表")
    private List<ApprovalNodeDTO> nodes;

    @Schema(description = "审批记录列表")
    private List<ApprovalRecordDTO> records;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "完成时间")
    private LocalDateTime finishedAt;

    @Schema(description = "预计完成时间")
    private LocalDateTime expectedFinishTime;

    @Schema(description = "是否已读（当前用户）")
    private Boolean isRead;

    @Schema(description = "剩余审批节点数")
    private Integer remainingNodes;

    @Schema(description = "已审批节点数")
    private Integer approvedNodes;

    @Schema(description = "总节点数")
    private Integer totalNodes;

    @Schema(description = "审批标题")
    private String approvalTitle;

    @Schema(description = "审批类型")
    private ApprovalType approvalType;
}
