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
@TableName("knowledge_article")
public class KnowledgeArticle implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("title")
    private String title;

    @TableField("content")
    private String content;

    @TableField("summary")
    private String summary;

    @TableField("category")
    private String category;

    @TableField("tags")
    private String tags;

    @TableField("cover_image")
    private String coverImage;

    @TableField("author_id")
    private Long authorId;

    @TableField("author_name")
    private String authorName;

    @TableField("status")
    private String status = "draft";

    @TableField("view_count")
    private Integer viewCount = 0;

    @TableField("like_count")
    private Integer likeCount = 0;

    @TableField("comment_count")
    private Integer commentCount = 0;

    @TableField("favorite_count")
    private Integer favoriteCount = 0;

    @TableField("is_top")
    private Boolean isTop = false;

    @TableField("is_recommend")
    private Boolean isRecommend = false;

    @TableField("pet_type")
    private String petType;

    @TableField("pet_breed")
    private String petBreed;

    @TableField("source")
    private String source;

    @TableField("source_url")
    private String sourceUrl;

    @TableField("publish_time")
    private LocalDateTime publishTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
