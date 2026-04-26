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
@TableName("crm_marketing_campaign")
public class CrmMarketingCampaign implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("campaign_name")
    private String campaignName;

    @TableField("campaign_type")
    private String campaignType;

    @TableField("description")
    private String description;

    @TableField("start_date")
    private LocalDate startDate;

    @TableField("end_date")
    private LocalDate endDate;

    @TableField("budget")
    private BigDecimal budget;

    @TableField("actual_cost")
    private BigDecimal actualCost;

    @TableField("target_audience")
    private String targetAudience;

    @TableField("expected_reach")
    private Integer expectedReach;

    @TableField("actual_reach")
    private Integer actualReach;

    @TableField("expected_conversion")
    private BigDecimal expectedConversion;

    @TableField("actual_conversion")
    private BigDecimal actualConversion;

    @TableField("status")
    private String status = "draft";

    @TableField("created_by")
    private Integer createdBy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;

    @TableField(exist = false)
    private Admin creator;
}
