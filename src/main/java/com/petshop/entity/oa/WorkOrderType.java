package com.petshop.entity.oa;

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
 * 工单类型实体类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("work_order_type")
@Schema(description = "工单类型")
public class WorkOrderType {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 类型名称
     */
    @Schema(description = "类型名称")
    private String typeName;

    /**
     * 类型编码
     */
    @Schema(description = "类型编码")
    private String typeCode;

    /**
     * 父类型 ID（支持多级分类）
     */
    @Schema(description = "父类型 ID")
    private Integer parentId;

    /**
     * 类型描述
     */
    @Schema(description = "类型描述")
    private String description;

    /**
     * 图标
     */
    @Schema(description = "图标")
    private String icon;

    /**
     * 排序
     */
    @Schema(description = "排序")
    private Integer sort;

    /**
     * 默认处理部门 ID
     */
    @Schema(description = "默认处理部门 ID")
    private Integer defaultDepartmentId;

    /**
     * 默认处理部门名称
     */
    @Schema(description = "默认处理部门名称")
    private String defaultDepartmentName;

    /**
     * 默认处理人 ID
     */
    @Schema(description = "默认处理人 ID")
    private Integer defaultHandlerId;

    /**
     * 默认处理人姓名
     */
    @Schema(description = "默认处理人姓名")
    private String defaultHandlerName;

    /**
     * SLA 响应时间（分钟）
     */
    @Schema(description = "SLA 响应时间（分钟）")
    private Integer slaResponseTime;

    /**
     * SLA 解决时间（分钟）
     */
    @Schema(description = "SLA 解决时间（分钟）")
    private Integer slaResolveTime;

    /**
     * 状态（enabled-启用，disabled-禁用）
     */
    @Schema(description = "状态")
    private String status;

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
