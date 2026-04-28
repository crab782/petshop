package com.petshop.entity.analytics;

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
@TableName("analytics_predictions")
public class AnalyticsPrediction implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("prediction_type")
    private String predictionType;

    @TableField("target_date")
    private LocalDate targetDate;

    @TableField("dimension_key")
    private String dimensionKey;

    @TableField("dimension_value")
    private String dimensionValue;

    @TableField("algorithm")
    private String algorithm;

    @TableField("predicted_value")
    private BigDecimal predictedValue;

    @TableField("confidence_lower")
    private BigDecimal confidenceLower;

    @TableField("confidence_upper")
    private BigDecimal confidenceUpper;

    @TableField("confidence_level")
    private BigDecimal confidenceLevel;

    @TableField("accuracy_score")
    private BigDecimal accuracyScore;

    @TableField("model_params")
    private String modelParams;

    @TableField("feature_importance")
    private String featureImportance;

    @TableField("training_data_range")
    private String trainingDataRange;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
