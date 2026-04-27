package com.petshop.entity.prediction;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("inventory_replenishment")
@Schema(description = "补货建议")
public class InventoryReplenishment implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @TableField("replenishment_no")
    @Schema(description = "补货建议编号")
    private String replenishmentNo;

    @TableField("product_id")
    @Schema(description = "商品 ID")
    private Long productId;

    @TableField("product_name")
    @Schema(description = "商品名称")
    private String productName;

    @TableField("product_sku")
    @Schema(description = "商品 SKU")
    private String productSku;

    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Long merchantId;

    @TableField("merchant_name")
    @Schema(description = "商家名称")
    private String merchantName;

    @TableField("warehouse_id")
    @Schema(description = "仓库 ID")
    private Long warehouseId;

    @TableField("warehouse_name")
    @Schema(description = "仓库名称")
    private String warehouseName;

    @TableField("current_stock")
    @Schema(description = "当前库存")
    private Integer currentStock;

    @TableField("safety_stock")
    @Schema(description = "安全库存")
    private Integer safetyStock;

    @TableField("reorder_point")
    @Schema(description = "再订货点")
    private Integer reorderPoint;

    @TableField("suggested_quantity")
    @Schema(description = "建议补货数量")
    private Integer suggestedQuantity;

    @TableField("predicted_demand")
    @Schema(description = "预测需求量")
    private Integer predictedDemand;

    @TableField("prediction_period_days")
    @Schema(description = "预测周期（天）")
    private Integer predictionPeriodDays;

    @TableField("lead_time_days")
    @Schema(description = "采购提前期（天）")
    private Integer leadTimeDays;

    @TableField("unit_cost")
    @Schema(description = "单位成本")
    private BigDecimal unitCost;

    @TableField("estimated_total_cost")
    @Schema(description = "预估总成本")
    private BigDecimal estimatedTotalCost;

    @TableField("urgency_level")
    @Schema(description = "紧急程度：low-低，medium-中，high-高，urgent-紧急")
    private String urgencyLevel;

    @TableField("replenishment_type")
    @Schema(description = "补货类型：auto-自动建议，manual-手动创建，scheduled-定期补货")
    private String replenishmentType;

    @TableField("status")
    @Schema(description = "状态：pending-待处理，approved-已批准，ordered-已下单，received-已收货，cancelled-已取消")
    private String status;

    @TableField("prediction_model_id")
    @Schema(description = "预测模型 ID")
    private Long predictionModelId;

    @TableField("prediction_accuracy")
    @Schema(description = "预测准确率")
    private BigDecimal predictionAccuracy;

    @TableField("historical_sales_data")
    @Schema(description = "历史销售数据（JSON 格式）")
    private String historicalSalesData;

    @TableField("seasonal_factor")
    @Schema(description = "季节性因子")
    private BigDecimal seasonalFactor;

    @TableField("trend_factor")
    @Schema(description = "趋势因子")
    private BigDecimal trendFactor;

    @TableField("approved_by")
    @Schema(description = "审批人 ID")
    private Long approvedBy;

    @TableField("approved_name")
    @Schema(description = "审批人姓名")
    private String approvedName;

    @TableField("approved_at")
    @Schema(description = "审批时间")
    private LocalDateTime approvedAt;

    @TableField("purchase_order_id")
    @Schema(description = "关联采购订单 ID")
    private Long purchaseOrderId;

    @TableField("purchase_order_no")
    @Schema(description = "关联采购订单号")
    private String purchaseOrderNo;

    @TableField("remark")
    @Schema(description = "备注")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
