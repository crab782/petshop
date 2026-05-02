package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("platform_marketing_channel")
public class MarketingChannel implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("channel_name")
    private String channelName;

    @TableField("channel_code")
    private String channelCode;

    @TableField("channel_type")
    private String channelType;

    @TableField("description")
    private String description;

    @TableField("icon")
    private String icon;

    @TableField("contact_person")
    private String contactPerson;

    @TableField("contact_phone")
    private String contactPhone;

    @TableField("contact_email")
    private String contactEmail;

    @TableField("cooperation_type")
    private String cooperationType;

    @TableField("commission_rate")
    private BigDecimal commissionRate;

    @TableField("min_settlement_amount")
    private BigDecimal minSettlementAmount;

    @TableField("settlement_cycle")
    private String settlementCycle;

    @TableField("tracking_code")
    private String trackingCode;

    @TableField("tracking_url")
    private String trackingUrl;

    @TableField("api_key")
    private String apiKey;

    @TableField("api_secret")
    private String apiSecret;

    @TableField("status")
    private String status;

    @TableField("start_date")
    private LocalDate startDate;

    @TableField("end_date")
    private LocalDate endDate;

    @TableField("total_clicks")
    private Integer totalClicks;

    @TableField("total_conversions")
    private Integer totalConversions;

    @TableField("budget")
    private BigDecimal budget;

    @TableField("actual_cost")
    private BigDecimal actualCost;

    @TableField("conversion_rate")
    private BigDecimal conversionRate;

    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    @TableField("total_commission")
    private BigDecimal totalCommission;

    @TableField("last_settlement_date")
    private LocalDate lastSettlementDate;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_by", fill = FieldFill.INSERT)
    private Integer createdBy;

    @TableField(value = "updated_by", fill = FieldFill.INSERT_UPDATE)
    private Integer updatedBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
