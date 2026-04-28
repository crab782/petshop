package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("kol_collaboration")
public class KolCollaboration implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("kol_name")
    private String kolName;

    @TableField("kol_platform")
    private String kolPlatform;

    @TableField("kol_account")
    private String kolAccount;

    @TableField("kol_follower_count")
    private Integer kolFollowerCount;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("product_id")
    private Long productId;

    @TableField("collaboration_type")
    private String collaborationType;

    @TableField("start_time")
    private LocalDateTime startTime;

    @TableField("end_time")
    private LocalDateTime endTime;

    @TableField("contract_amount")
    private BigDecimal contractAmount;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("promotion_link")
    private String promotionLink;

    @TableField("promotion_code")
    private String promotionCode;

    @TableField("total_clicks")
    private Integer totalClicks;

    @TableField("total_views")
    private Integer totalViews;

    @TableField("total_conversions")
    private Integer totalConversions;

    @TableField("total_sales")
    private BigDecimal totalSales;

    @TableField("total_commission")
    private BigDecimal totalCommission;

    @TableField("settled_commission")
    private BigDecimal settledCommission;

    @TableField("pending_commission")
    private BigDecimal pendingCommission;

    @TableField("status")
    private String status;

    @TableField("settlement_status")
    private String settlementStatus;

    @TableField("last_settlement_time")
    private LocalDateTime lastSettlementTime;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
