package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("supply_demand_match")
public class SupplyDemandMatch implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("pet_breed")
    private String petBreed;

    @TableField("pet_type")
    private String petType;

    @TableField("region")
    private String region;

    @TableField("service_type")
    private String serviceType;

    @TableField("demand_quantity")
    private Integer demandQuantity;

    @TableField("supply_quantity")
    private Integer supplyQuantity;

    @TableField("gap_quantity")
    private Integer gapQuantity;

    @TableField("match_rate")
    private BigDecimal matchRate;

    @TableField("demand_trend")
    private String demandTrend;

    @TableField("supply_trend")
    private String supplyTrend;

    @TableField("price_trend")
    private String priceTrend;

    @TableField("avg_price")
    private BigDecimal avgPrice;

    @TableField("price_change_rate")
    private BigDecimal priceChangeRate;

    @TableField("market_saturation")
    private BigDecimal marketSaturation;

    @TableField("competition_level")
    private String competitionLevel;

    @TableField("opportunity_score")
    private BigDecimal opportunityScore;

    @TableField("risk_level")
    private String riskLevel;

    @TableField("recommendations")
    private String recommendations;

    @TableField("analysis_period_start")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime analysisPeriodStart;

    @TableField("analysis_period_end")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime analysisPeriodEnd;

    @TableField("data_sources")
    private String dataSources;

    @TableField("prediction_accuracy")
    private BigDecimal predictionAccuracy;

    @TableField("match_status")
    private Integer matchStatus;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
