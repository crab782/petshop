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
 * 审批流程定义实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_approval_process")
@Schema(description = "审批流程定义")
public class OaApprovalProcess {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 流程名称
     */
    @Schema(description = "流程名称")
    private String name;

    /**
     * 审批类型
     */
    @Schema(description = "审批类型")
    private String type;

    /**
     * 流程描述
     */
    @Schema(description = "流程描述")
    private String description;

    /**
     * 流程节点配置（JSON 格式）
     */
    @Schema(description = "流程节点配置")
    private String nodeConfig;

    /**
     * 排序顺序
     */
    @Schema(description = "排序顺序")
    private Integer sortOrder;

    /**
     * 是否启用（0-不启用，1-启用）
     */
    @Schema(description = "是否启用")
    private Boolean isActive;

    /**
     * 创建人 ID
     */
    @Schema(description = "创建人 ID")
    private Integer creatorId;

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
