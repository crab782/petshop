package com.petshop.entity.content;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 知识库分类实体类
 * 用于管理宠物知识库的分类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("knowledge_category")
@Schema(description = "知识库分类")
public class KnowledgeCategory implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 分类名称
     */
    @TableField("name")
    @Schema(description = "分类名称")
    private String name;

    /**
     * 分类图标
     */
    @TableField("icon")
    @Schema(description = "分类图标")
    private String icon;

    /**
     * 分类描述
     */
    @TableField("description")
    @Schema(description = "分类描述")
    private String description;

    /**
     * 父分类 ID（0 表示顶级分类）
     */
    @TableField("parent_id")
    @Schema(description = "父分类 ID（0 表示顶级分类）")
    private Integer parentId;

    /**
     * 分类层级（1-一级，2-二级，3-三级）
     */
    @TableField("level")
    @Schema(description = "分类层级（1-一级，2-二级，3-三级）")
    private Integer level;

    /**
     * 排序（数字越小越靠前）
     */
    @TableField("sort_order")
    @Schema(description = "排序（数字越小越靠前）")
    private Integer sortOrder;

    /**
     * 状态：enabled-启用，disabled-禁用
     */
    @TableField("status")
    @Schema(description = "状态：enabled-启用，disabled-禁用")
    private String status;

    /**
     * 文章数量
     */
    @TableField("article_count")
    @Schema(description = "文章数量")
    private Integer articleCount;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
