package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 审批节点实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_approval_node")
@Schema(description = "审批节点")
public class OaApprovalNode {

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
     * 节点名称
     */
    @Schema(description = "节点名称")
    private String nodeName;

    /**
     * 节点顺序
     */
    @Schema(description = "节点顺序")
    private Integer nodeOrder;

    /**
     * 节点状态
     */
    @Schema(description = "节点状态")
    private String nodeStatus;

    /**
     * 节点类型
     */
    @Schema(description = "节点类型")
    private String nodeType;

    /**
     * 节点审批人 ID
     */
    @Schema(description = "节点审批人 ID")
    private Long nodeApprover;

    /**
     * 审批人 ID（商家用户 ID）
     */
    @Schema(description = "审批人 ID")
    private Integer approverId;

    /**
     * 审批人姓名
     */
    @Schema(description = "审批人姓名")
    private String approverName;

    /**
     * 审批角色（经理、财务、人事等）
     */
    @Schema(description = "审批角色")
    private String approverRole;

    /**
     * 是否已审批（0-未审批，1-已审批）
     */
    @Schema(description = "是否已审批")
    private Boolean isApproved;

    /**
     * 审批意见
     */
    @Schema(description = "审批意见")
    private String opinion;

    /**
     * 审批时间
     */
    @Schema(description = "审批时间")
    private LocalDateTime approvedAt;

    /**
     * 审批时间（别名）
     */
    @Schema(description = "审批时间")
    private LocalDateTime approveTime;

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
}
