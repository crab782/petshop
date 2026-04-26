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
 * 审批流程实例实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_approval_instance")
@Schema(description = "审批流程实例")
public class OaApprovalInstance {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 审批 ID
     */
    @Schema(description = "审批 ID")
    private Integer approvalId;

    /**
     * 流程定义 ID
     */
    @Schema(description = "流程定义 ID")
    private Integer processId;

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
     * 节点审批人 ID
     */
    @Schema(description = "节点审批人 ID")
    private Integer nodeApprover;

    /**
     * 节点审批人姓名
     */
    @Schema(description = "节点审批人姓名")
    private String nodeApproverName;

    /**
     * 节点状态（pending/approved/rejected）
     */
    @Schema(description = "节点状态")
    private String nodeStatus;

    /**
     * 审批意见
     */
    @Schema(description = "审批意见")
    private String approvalOpinion;

    /**
     * 审批时间
     */
    @Schema(description = "审批时间")
    private LocalDateTime approvedAt;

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
