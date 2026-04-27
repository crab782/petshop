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
@TableName("pet_supply_demand")
@Schema(description = "活体供需")
public class PetSupplyDemand implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @TableField("record_no")
    @Schema(description = "记录编号")
    private String recordNo;

    @TableField("pet_type")
    @Schema(description = "宠物类型：dog-狗，cat-猫，bird-鸟，fish-鱼，rabbit-兔子，hamster-仓鼠，other-其他")
    private String petType;

    @TableField("pet_breed")
    @Schema(description = "宠物品种")
    private String petBreed;

    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Long merchantId;

    @TableField("merchant_name")
    @Schema(description = "商家名称")
    private String merchantName;

    @TableField("region")
    @Schema(description = "地区")
    private String region;

    @TableField("record_date")
    @Schema(description = "记录日期")
    private LocalDateTime recordDate;

    @TableField("prediction_period_start")
    @Schema(description = "预测周期起始")
    private LocalDateTime predictionPeriodStart;

    @TableField("prediction_period_end")
    @Schema(description = "预测周期结束")
    private LocalDateTime predictionPeriodEnd;

    @TableField("supply_quantity")
    @Schema(description = "供应数量")
    private Integer supplyQuantity;

    @TableField("predicted_supply")
    @Schema(description = "预测供应量")
    private Integer predictedSupply;

    @TableField("demand_quantity")
    @Schema(description = "需求数量")
    private Integer demandQuantity;

    @TableField("predicted_demand")
    @Schema(description = "预测需求量")
    private Integer predictedDemand;

    @TableField("supply_demand_ratio")
    @Schema(description = "供需比")
    private BigDecimal supplyDemandRatio;

    @TableField("gap_quantity")
    @Schema(description = "缺口数量")
    private Integer gapQuantity;

    @TableField("gap_type")
    @Schema(description = "缺口类型：shortage-短缺，surplus-过剩，balanced-平衡")
    private String gapType;

    @TableField("avg_price")
    @Schema(description = "平均价格")
    private BigDecimal avgPrice;

    @TableField("predicted_price")
    @Schema(description = "预测价格")
    private BigDecimal predictedPrice;

    @TableField("price_trend")
    @Schema(description = "价格趋势：rising-上涨，falling-下跌，stable-稳定")
    private String priceTrend;

    @TableField("price_change_rate")
    @Schema(description = "价格变化率（%）")
    private BigDecimal priceChangeRate;

    @TableField("market_status")
    @Schema(description = "市场状态：hot-火热，normal-正常，cold-冷清")
    private String marketStatus;

    @TableField("recommendation")
    @Schema(description = "建议：increase_supply-增加供应，reduce_supply-减少供应，maintain-保持现状")
    private String recommendation;

    @TableField("status")
    @Schema(description = "状态：active-有效，expired-已过期，archived-已归档")
    private String status;

    @TableField("prediction_model_id")
    @Schema(description = "预测模型 ID")
    private Long predictionModelId;

    @TableField("historical_data")
    @Schema(description = "历史数据（JSON 格式）")
    private String historicalData;

    @TableField("seasonal_factor")
    @Schema(description = "季节性因子")
    private BigDecimal seasonalFactor;

    @TableField("festival_factor")
    @Schema(description = "节假日因子")
    private BigDecimal festivalFactor;

    @TableField("trend_factor")
    @Schema(description = "趋势因子")
    private BigDecimal trendFactor;

    @TableField("external_factors")
    @Schema(description = "外部影响因素（JSON 格式）")
    private String externalFactors;

    @TableField("confidence_level")
    @Schema(description = "预测置信度（%）")
    private BigDecimal confidenceLevel;

    @TableField("data_sources")
    @Schema(description = "数据来源（JSON 格式）")
    private String dataSources;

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
