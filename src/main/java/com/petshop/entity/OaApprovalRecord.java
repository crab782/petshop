package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ApprovalStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 审批记录实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_approval_record")
@Schema(description = "审批记录")
public class OaApprovalRecord {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 审批流程 ID
     */
    @Schema(description = "审批流程 ID")
    private Integer approvalId;

    /**
     * 审批节点 ID
     */
    @Schema(description = "审批节点 ID")
    private Integer nodeId;

    /**
     * 审批人 ID（商家用户 ID）
     */
    @Schema(description = "审批人 ID")
    private Integer approverId;

    /**
     * 操作人 ID
     */
    @Schema(description = "操作人 ID")
    private Integer operatorId;

    /**
     * 审批人姓名
     */
    @Schema(description = "审批人姓名")
    private String approverName;

    /**
     * 审批操作（APPROVE-通过，REJECT-拒绝，WITHDRAW-撤回）
     */
    @Schema(description = "审批操作")
    private String action;

    /**
     * 审批意见/评论
     */
    @Schema(description = "审批意见")
    private String opinion;

    /**
     * 评论
     */
    @Schema(description = "评论")
    private String comment;

    /**
     * 审批状态
     */
    @Schema(description = "审批状态")
    private ApprovalStatus status;

    /**
     * 审批时间
     */
    @Schema(description = "审批时间")
    private LocalDateTime approvedAt;

    /**
     * IP 地址
     */
    @Schema(description = "IP 地址")
    private String ipAddress;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
