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
 * KOL合作实体类
 * 用于记录KOL与平台或商家的合作信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("kol_cooperation")
@Schema(description = "KOL合作")
public class KolCooperation implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * KOL ID
     */
    @TableField("kol_id")
    @Schema(description = "KOL ID")
    private Integer kolId;

    /**
     * 合作方类型：platform-平台，merchant-商家
     */
    @TableField("partner_type")
    @Schema(description = "合作方类型：platform-平台，merchant-商家")
    private String partnerType;

    /**
     * 合作方 ID（平台管理员 ID 或商家 ID）
     */
    @TableField("partner_id")
    @Schema(description = "合作方 ID（平台管理员 ID 或商家 ID）")
    private Integer partnerId;

    /**
     * 合作标题
     */
    @TableField("title")
    @Schema(description = "合作标题")
    private String title;

    /**
     * 合作描述
     */
    @TableField("description")
    @Schema(description = "合作描述")
    private String description;

    /**
     * 合作类型：promotion-推广，review-测评，live-直播，video-视频，article-文章
     */
    @TableField("cooperation_type")
    @Schema(description = "合作类型：promotion-推广，review-测评，live-直播，video-视频，article-文章")
    private String cooperationType;

    /**
     * 合作内容（JSON）
     */
    @TableField("cooperation_content")
    @Schema(description = "合作内容（JSON）")
    private String cooperationContent;

    /**
     * 关联商品 ID（JSON 数组）
     */
    @TableField("product_ids")
    @Schema(description = "关联商品 ID（JSON 数组）")
    private String productIds;

    /**
     * 关联服务 ID（JSON 数组）
     */
    @TableField("service_ids")
    @Schema(description = "关联服务 ID（JSON 数组）")
    private String serviceIds;

    /**
     * 合作开始时间
     */
    @TableField("start_time")
    @Schema(description = "合作开始时间")
    private LocalDateTime startTime;

    /**
     * 合作结束时间
     */
    @TableField("end_time")
    @Schema(description = "合作结束时间")
    private LocalDateTime endTime;

    /**
     * 合作费用
     */
    @TableField("fee")
    @Schema(description = "合作费用")
    private BigDecimal fee;

    /**
     * 支付状态：unpaid-未支付，paid-已支付，refunded-已退款
     */
    @TableField("payment_status")
    @Schema(description = "支付状态：unpaid-未支付，paid-已支付，refunded-已退款")
    private String paymentStatus;

    /**
     * 支付时间
     */
    @TableField("paid_at")
    @Schema(description = "支付时间")
    private LocalDateTime paidAt;

    /**
     * 合作状态：pending-待确认，confirmed-已确认，ongoing-进行中，completed-已完成，cancelled-已取消
     */
    @TableField("status")
    @Schema(description = "合作状态：pending-待确认，confirmed-已确认，ongoing-进行中，completed-已完成，cancelled-已取消")
    private String status;

    /**
     * 合作成果（JSON）
     */
    @TableField("result")
    @Schema(description = "合作成果（JSON）")
    private String result;

    /**
     * 评价分数（1-5）
     */
    @TableField("rating")
    @Schema(description = "评价分数（1-5）")
    private Integer rating;

    /**
     * 评价内容
     */
    @TableField("review")
    @Schema(description = "评价内容")
    private String review;

    /**
     * 评价时间
     */
    @TableField("reviewed_at")
    @Schema(description = "评价时间")
    private LocalDateTime reviewedAt;

    /**
     * 备注
     */
    @TableField("remarks")
    @Schema(description = "备注")
    private String remarks;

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
