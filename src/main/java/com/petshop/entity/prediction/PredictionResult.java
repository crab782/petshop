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
@TableName("prediction_result")
@Schema(description = "预测结果")
public class PredictionResult implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @TableField("prediction_no")
    @Schema(description = "预测编号")
    private String predictionNo;

    @TableField("model_id")
    @Schema(description = "关联模型 ID")
    private Long modelId;

    @TableField("model_name")
    @Schema(description = "模型名称")
    private String modelName;

    @TableField("prediction_type")
    @Schema(description = "预测类型：sales-销售预测，inventory-库存预测，demand-需求预测，resource-资源预测")
    private String predictionType;

    @TableField("target_entity_type")
    @Schema(description = "目标实体类型：product-商品，service-服务，merchant-商家，resource-资源")
    private String targetEntityType;

    @TableField("target_entity_id")
    @Schema(description = "目标实体 ID")
    private Long targetEntityId;

    @TableField("target_entity_name")
    @Schema(description = "目标实体名称")
    private String targetEntityName;

    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Long merchantId;

    @TableField("prediction_time")
    @Schema(description = "预测时间")
    private LocalDateTime predictionTime;

    @TableField("prediction_period_start")
    @Schema(description = "预测周期起始时间")
    private LocalDateTime predictionPeriodStart;

    @TableField("prediction_period_end")
    @Schema(description = "预测周期结束时间")
    private LocalDateTime predictionPeriodEnd;

    @TableField("predicted_value")
    @Schema(description = "预测值")
    private BigDecimal predictedValue;

    @TableField("confidence_lower")
    @Schema(description = "置信区间下限")
    private BigDecimal confidenceLower;

    @TableField("confidence_upper")
    @Schema(description = "置信区间上限")
    private BigDecimal confidenceUpper;

    @TableField("confidence_level")
    @Schema(description = "置信水平（%）")
    private BigDecimal confidenceLevel;

    @TableField("actual_value")
    @Schema(description = "实际值（事后填充）")
    private BigDecimal actualValue;

    @TableField("prediction_error")
    @Schema(description = "预测误差")
    private BigDecimal predictionError;

    @TableField("error_rate")
    @Schema(description = "误差率（%）")
    private BigDecimal errorRate;

    @TableField("prediction_status")
    @Schema(description = "预测状态：pending-待验证，verified-已验证，accurate-准确，inaccurate-不准确")
    private String predictionStatus;

    @TableField("feature_importance")
    @Schema(description = "特征重要性（JSON 格式）")
    private String featureImportance;

    @TableField("prediction_factors")
    @Schema(description = "预测因素分析（JSON 格式）")
    private String predictionFactors;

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
