package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("ugc_content")
public class UgcContent implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("title")
    private String title;

    @TableField("content")
    private String content;

    @TableField("content_type")
    private String contentType;

    @TableField("media_urls")
    private String mediaUrls;

    @TableField("tags")
    private String tags;

    @TableField("status")
    private String status;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("audit_reason")
    private String auditReason;

    @TableField("auditor_id")
    private Long auditorId;

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("like_count")
    private Integer likeCount;

    @TableField("comment_count")
    private Integer commentCount;

    @TableField("share_count")
    private Integer shareCount;

    @TableField("view_count")
    private Integer viewCount;

    @TableField("is_top")
    private Boolean isTop;

    @TableField("is_hot")
    private Boolean isHot;

    @TableField("is_recommend")
    private Boolean isRecommend;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField("published_at")
    private LocalDateTime publishedAt;
}
