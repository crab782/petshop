package com.petshop.entity.content;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 宠物知识库实体类
 * 用于存储宠物相关的知识文章
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pet_knowledge")
@Schema(description = "宠物知识库")
public class PetKnowledge implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 分类 ID
     */
    @TableField("category_id")
    @Schema(description = "分类 ID")
    private Integer categoryId;

    /**
     * 文章标题
     */
    @TableField("title")
    @Schema(description = "文章标题")
    private String title;

    /**
     * 文章摘要
     */
    @TableField("summary")
    @Schema(description = "文章摘要")
    private String summary;

    /**
     * 文章内容（富文本）
     */
    @TableField("content")
    @Schema(description = "文章内容（富文本）")
    private String content;

    /**
     * 封面图片 URL
     */
    @TableField("cover_image")
    @Schema(description = "封面图片 URL")
    private String coverImage;

    /**
     * 作者 ID
     */
    @TableField("author_id")
    @Schema(description = "作者 ID")
    private Integer authorId;

    /**
     * 作者类型：admin-平台管理员，merchant-商家，kol-意见领袖
     */
    @TableField("author_type")
    @Schema(description = "作者类型：admin-平台管理员，merchant-商家，kol-意见领袖")
    private String authorType;

    /**
     * 文章标签（JSON 数组）
     */
    @TableField("tags")
    @Schema(description = "文章标签（JSON 数组）")
    private String tags;

    /**
     * 阅读量
     */
    @TableField("view_count")
    @Schema(description = "阅读量")
    private Integer viewCount;

    /**
     * 点赞数
     */
    @TableField("like_count")
    @Schema(description = "点赞数")
    private Integer likeCount;

    /**
     * 收藏数
     */
    @TableField("collect_count")
    @Schema(description = "收藏数")
    private Integer collectCount;

    /**
     * 评论数
     */
    @TableField("comment_count")
    @Schema(description = "评论数")
    private Integer commentCount;

    /**
     * 分享数
     */
    @TableField("share_count")
    @Schema(description = "分享数")
    private Integer shareCount;

    /**
     * 文章状态：draft-草稿，published-已发布，offline-已下架
     */
    @TableField("status")
    @Schema(description = "文章状态：draft-草稿，published-已发布，offline-已下架")
    private String status;

    /**
     * 是否置顶
     */
    @TableField("is_top")
    @Schema(description = "是否置顶")
    private Boolean isTop;

    /**
     * 是否推荐
     */
    @TableField("is_recommend")
    @Schema(description = "是否推荐")
    private Boolean isRecommend;

    /**
     * 发布时间
     */
    @TableField("published_at")
    @Schema(description = "发布时间")
    private LocalDateTime publishedAt;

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
