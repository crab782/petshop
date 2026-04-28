package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ApprovalStatus;
import com.petshop.enums.ApprovalType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("approval_workflow")
@Schema(description = "审批流程")
public class ApprovalWorkflow {

    @TableId(type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Long id;

    @Schema(description = "审批单号")
    private String workflowNo;

    @Schema(description = "审批类型")
    private ApprovalType type;

    @Schema(description = "审批标题")
    private String title;

    @Schema(description = "申请人ID")
    private Long applicantId;

    @Schema(description = "申请人姓名")
    private String applicantName;

    @Schema(description = "申请部门")
    private String department;

    @Schema(description = "申请原因")
    private String reason;

    @Schema(description = "关联业务ID")
    private Long businessId;

    @Schema(description = "关联业务类型")
    private String businessType;

    @Schema(description = "附件URL（多个用逗号分隔）")
    private String attachmentUrls;

    @Schema(description = "当前审批节点ID")
    private Long currentNodeId;

    @Schema(description = "当前审批节点名称")
    private String currentNodeName;

    @Schema(description = "当前审批人ID")
    private Long currentApproverId;

    @Schema(description = "当前审批人姓名")
    private String currentApproverName;

    @Schema(description = "审批状态")
    private ApprovalStatus status;

    @Schema(description = "紧急程度（1-普通，2-紧急，3-非常紧急）")
    private Integer urgencyLevel;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "完成时间")
    private LocalDateTime finishedAt;
}
