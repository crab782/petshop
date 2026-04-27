package com.petshop.entity.content;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * UGC评论实体类
 * 用于存储用户对内容的评论
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("ugc_comment")
@Schema(description = "UGC评论")
public class UgcComment implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 内容 ID
     */
    @TableField("content_id")
    @Schema(description = "内容 ID")
    private Integer contentId;

    /**
     * 评论用户 ID
     */
    @TableField("user_id")
    @Schema(description = "评论用户 ID")
    private Integer userId;

    /**
     * 父评论 ID（0 表示一级评论）
     */
    @TableField("parent_id")
    @Schema(description = "父评论 ID（0 表示一级评论）")
    private Integer parentId;

    /**
     * 回复用户 ID
     */
    @TableField("reply_user_id")
    @Schema(description = "回复用户 ID")
    private Integer replyUserId;

    /**
     * 评论内容
     */
    @TableField("content")
    @Schema(description = "评论内容")
    private String content;

    /**
     * 评论图片（JSON 数组）
     */
    @TableField("images")
    @Schema(description = "评论图片（JSON 数组）")
    private String images;

    /**
     * 点赞数
     */
    @TableField("like_count")
    @Schema(description = "点赞数")
    private Integer likeCount;

    /**
     * 回复数
     */
    @TableField("reply_count")
    @Schema(description = "回复数")
    private Integer replyCount;

    /**
     * 评论状态：normal-正常，hidden-已隐藏，deleted-已删除
     */
    @TableField("status")
    @Schema(description = "评论状态：normal-正常，hidden-已隐藏，deleted-已删除")
    private String status;

    /**
     * 审核状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    @TableField("audit_status")
    @Schema(description = "审核状态：pending-待审核，approved-已通过，rejected-已拒绝")
    private String auditStatus;

    /**
     * 审核备注
     */
    @TableField("audit_remark")
    @Schema(description = "审核备注")
    private String auditRemark;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    @Schema(description = "审核人 ID")
    private Integer auditorId;

    /**
     * 审核时间
     */
    @TableField("audited_at")
    @Schema(description = "审核时间")
    private LocalDateTime auditedAt;

    /**
     * 是否置顶
     */
    @TableField("is_top")
    @Schema(description = "是否置顶")
    private Boolean isTop;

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
