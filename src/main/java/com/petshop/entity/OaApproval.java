package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ApprovalType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 审批流程实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_approval")
@Schema(description = "审批流程")
public class OaApproval {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 审批单号
     */
    @Schema(description = "审批单号")
    private String approvalNo;

    /**
     * 审批类型
     */
    @Schema(description = "审批类型")
    private ApprovalType type;

    /**
     * 标题
     */
    @Schema(description = "标题")
    private String title;

    /**
     * 商家 ID
     */
    @Schema(description = "商家 ID")
    private Long merchantId;

    /**
     * 创建人 ID
     */
    @Schema(description = "创建人 ID")
    private Long creatorId;

    /**
     * 申请人 ID（商家用户 ID）
     */
    @Schema(description = "申请人 ID")
    private Integer applicantId;

    /**
     * 申请人姓名
     */
    @Schema(description = "申请人姓名")
    private String applicantName;

    /**
     * 申请部门
     */
    @Schema(description = "申请部门")
    private String department;

    /**
     * 申请原因
     */
    @Schema(description = "申请原因")
    private String reason;

    /**
     * 附件 URL（多个附件用逗号分隔）
     */
    @Schema(description = "附件 URL")
    private String attachmentUrls;

    /**
     * 当前审批节点 ID
     */
    @Schema(description = "当前审批节点 ID")
    private Integer currentNodeId;

    /**
     * 当前节点
     */
    @Schema(description = "当前节点")
    private int currentNode;

    /**
     * 审批状态
     */
    @Schema(description = "审批状态")
    private String status;

    /**
     * 紧急程度（1-普通，2-紧急，3-非常紧急）
     */
    @Schema(description = "紧急程度")
    private Integer urgencyLevel;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    /**
     * 完成时间
     */
    @Schema(description = "完成时间")
    private LocalDateTime finishedAt;

    /**
     * 结束时间
     */
    @Schema(description = "结束时间")
    private LocalDateTime endTime;
}
