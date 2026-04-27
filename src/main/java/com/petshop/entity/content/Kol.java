package com.petshop.entity.content;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * KOL实体类
 * 用于存储关键意见领袖（Key Opinion Leader）信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("kol")
@Schema(description = "KOL意见领袖")
public class Kol implements Serializable {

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
     * KOL 名称
     */
    @TableField("name")
    @Schema(description = "KOL 名称")
    private String name;

    /**
     * 头像 URL
     */
    @TableField("avatar")
    @Schema(description = "头像 URL")
    private String avatar;

    /**
     * 个人简介
     */
    @TableField("bio")
    @Schema(description = "个人简介")
    private String bio;

    /**
     * 领域标签（JSON 数组）
     */
    @TableField("tags")
    @Schema(description = "领域标签（JSON 数组）")
    private String tags;

    /**
     * 专业领域
     */
    @TableField("expertise")
    @Schema(description = "专业领域")
    private String expertise;

    /**
     * 粉丝数
     */
    @TableField("fans_count")
    @Schema(description = "粉丝数")
    private Integer fansCount;

    /**
     * 内容数
     */
    @TableField("content_count")
    @Schema(description = "内容数")
    private Integer contentCount;

    /**
     * 获赞数
     */
    @TableField("like_count")
    @Schema(description = "获赞数")
    private Integer likeCount;

    /**
     * 合作次数
     */
    @TableField("cooperation_count")
    @Schema(description = "合作次数")
    private Integer cooperationCount;

    /**
     * 影响力指数
     */
    @TableField("influence_score")
    @Schema(description = "影响力指数")
    private BigDecimal influenceScore;

    /**
     * 合作报价
     */
    @TableField("cooperation_price")
    @Schema(description = "合作报价")
    private BigDecimal cooperationPrice;

    /**
     * 联系方式
     */
    @TableField("contact")
    @Schema(description = "联系方式")
    private String contact;

    /**
     * 社交媒体账号（JSON）
     */
    @TableField("social_accounts")
    @Schema(description = "社交媒体账号（JSON）")
    private String socialAccounts;

    /**
     * 认证状态：unverified-未认证，pending-审核中，verified-已认证，rejected-已拒绝
     */
    @TableField("verify_status")
    @Schema(description = "认证状态：unverified-未认证，pending-审核中，verified-已认证，rejected-已拒绝")
    private String verifyStatus;

    /**
     * 认证时间
     */
    @TableField("verified_at")
    @Schema(description = "认证时间")
    private LocalDateTime verifiedAt;

    /**
     * KOL 状态：active-活跃，inactive-不活跃，banned-已封禁
     */
    @TableField("status")
    @Schema(description = "KOL 状态：active-活跃，inactive-不活跃，banned-已封禁")
    private String status;

    /**
     * 是否推荐
     */
    @TableField("is_recommend")
    @Schema(description = "是否推荐")
    private Boolean isRecommend;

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
