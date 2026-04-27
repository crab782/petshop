package com.petshop.entity.content;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * UGC内容实体类
 * 用于存储用户生成的内容（帖子、视频、图片、文章等）
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("ugc_content")
@Schema(description = "UGC内容")
public class UgcContent implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Integer id;

    @TableField("user_id")
    @Schema(description = "用户ID")
    private Integer userId;

    @TableField("content_type")
    @Schema(description = "内容类型：post-帖子，video-视频，image-图片，article-文章")
    private String contentType;

    @TableField("title")
    @Schema(description = "内容标题")
    private String title;

    @TableField("content")
    @Schema(description = "内容正文")
    private String content;

    @TableField("media_urls")
    @Schema(description = "媒体资源URL列表（JSON数组）")
    private String mediaUrls;

    @TableField("cover_image")
    @Schema(description = "封面图片URL")
    private String coverImage;

    @TableField("pet_ids")
    @Schema(description = "关联宠物ID列表（JSON数组）")
    private String petIds;

    @TableField("tags")
    @Schema(description = "标签列表（JSON数组）")
    private String tags;

    @TableField("topic_id")
    @Schema(description = "话题ID")
    private Integer topicId;

    @TableField("location")
    @Schema(description = "发布位置")
    private String location;

    @TableField("view_count")
    @Schema(description = "浏览次数")
    private Integer viewCount;

    @TableField("like_count")
    @Schema(description = "点赞次数")
    private Integer likeCount;

    @TableField("comment_count")
    @Schema(description = "评论次数")
    private Integer commentCount;

    @TableField("share_count")
    @Schema(description = "分享次数")
    private Integer shareCount;

    @TableField("collect_count")
    @Schema(description = "收藏次数")
    private Integer collectCount;

    @TableField("status")
    @Schema(description = "状态：draft-草稿，pending-待审核，published-已发布，rejected-已拒绝，deleted-已删除，hidden-已隐藏")
    private String status;

    @TableField("reject_reason")
    @Schema(description = "拒绝原因")
    private String rejectReason;

    @TableField("publish_at")
    @Schema(description = "发布时间")
    private LocalDateTime publishAt;

    @TableField("is_top")
    @Schema(description = "是否置顶")
    private Boolean isTop;

    @TableField("is_hot")
    @Schema(description = "是否热门")
    private Boolean isHot;

    @TableField("is_recommend")
    @Schema(description = "是否推荐")
    private Boolean isRecommend;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
