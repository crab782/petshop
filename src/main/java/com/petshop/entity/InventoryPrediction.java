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
@TableName("inventory_prediction")
public class InventoryPrediction implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("product_id")
    private Long productId;

    @TableField("product_name")
    private String productName;

    @TableField("product_sku")
    private String productSku;

    @TableField("current_stock")
    private Integer currentStock;

    @TableField("safety_stock")
    private Integer safetyStock;

    @TableField("avg_daily_sales")
    private BigDecimal avgDailySales;

    @TableField("sales_trend")
    private String salesTrend;

    @TableField("predicted_demand")
    private Integer predictedDemand;

    @TableField("predicted_days")
    private Integer predictedDays;

    @TableField("replenishment_quantity")
    private Integer replenishmentQuantity;

    @TableField("replenishment_priority")
    private Integer replenishmentPriority;

    @TableField("prediction_model")
    private String predictionModel;

    @TableField("prediction_accuracy")
    private BigDecimal predictionAccuracy;

    @TableField("confidence_level")
    private BigDecimal confidenceLevel;

    @TableField("historical_data_range")
    private Integer historicalDataRange;

    @TableField("seasonality_factor")
    private BigDecimal seasonalityFactor;

    @TableField("promotion_impact")
    private BigDecimal promotionImpact;

    @TableField("prediction_status")
    private Integer predictionStatus;

    @TableField("prediction_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime predictionDate;

    @TableField("valid_until")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime validUntil;

    @TableField("actual_demand")
    private Integer actualDemand;

    @TableField("deviation_rate")
    private BigDecimal deviationRate;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
