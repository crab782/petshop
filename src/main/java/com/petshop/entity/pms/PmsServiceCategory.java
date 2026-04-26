package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 服务分类实体
 * 用于管理服务分类体系
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_service_category")
@Schema(description = "服务分类实体")
public class PmsServiceCategory implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "分类 ID")
    private Integer id;

    @TableField("parent_id")
    @Schema(description = "父分类 ID")
    private Integer parentId;

    @TableField("name")
    @Schema(description = "分类名称")
    private String name;

    @TableField("code")
    @Schema(description = "分类编码")
    private String code;

    @TableField("icon")
    @Schema(description = "分类图标")
    private String icon;

    @TableField("description")
    @Schema(description = "分类描述")
    private String description;

    @TableField("sort")
    @Schema(description = "排序值")
    private Integer sort = 0;

    @TableField("level")
    @Schema(description = "分类层级")
    private Integer level = 1;

    @TableField("status")
    @Schema(description = "状态：1-启用，0-禁用")
    private Integer status = 1;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
