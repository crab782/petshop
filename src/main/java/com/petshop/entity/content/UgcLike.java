package com.petshop.entity.content;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * UGC点赞实体类
 * 用于记录用户对内容的点赞关系
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("ugc_like")
@Schema(description = "UGC点赞")
public class UgcLike implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 目标类型：content-内容，comment-评论，knowledge-知识文章
     */
    @TableField("target_type")
    @Schema(description = "目标类型：content-内容，comment-评论，knowledge-知识文章")
    private String targetType;

    /**
     * 目标 ID
     */
    @TableField("target_id")
    @Schema(description = "目标 ID")
    private Integer targetId;

    /**
     * 点赞状态：liked-已点赞，unliked-已取消
     */
    @TableField("status")
    @Schema(description = "点赞状态：liked-已点赞，unliked-已取消")
    private String status;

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
