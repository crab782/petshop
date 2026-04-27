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
@TableName("prediction_model")
@Schema(description = "预测模型")
public class PredictionModel implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    @TableField("model_code")
    @Schema(description = "模型编号")
    private String modelCode;

    @TableField("model_name")
    @Schema(description = "模型名称")
    private String modelName;

    @TableField("model_type")
    @Schema(description = "模型类型：sales-销售预测，inventory-库存预测，demand-需求预测，resource-资源预测")
    private String modelType;

    @TableField("algorithm_type")
    @Schema(description = "算法类型：linear_regression-线性回归，arima-ARIMA，prophet-Prophet，lstm-LSTM，xgboost-XGBoost")
    private String algorithmType;

    @TableField("model_params")
    @Schema(description = "模型参数（JSON 格式）")
    private String modelParams;

    @TableField("train_start_time")
    @Schema(description = "训练数据起始时间")
    private LocalDateTime trainStartTime;

    @TableField("train_end_time")
    @Schema(description = "训练数据结束时间")
    private LocalDateTime trainEndTime;

    @TableField("train_sample_count")
    @Schema(description = "训练样本数量")
    private Integer trainSampleCount;

    @TableField("accuracy")
    @Schema(description = "模型准确率")
    private BigDecimal accuracy;

    @TableField("mse")
    @Schema(description = "均方误差（MSE）")
    private BigDecimal mse;

    @TableField("rmse")
    @Schema(description = "均方根误差（RMSE）")
    private BigDecimal rmse;

    @TableField("mae")
    @Schema(description = "平均绝对误差（MAE）")
    private BigDecimal mae;

    @TableField("model_status")
    @Schema(description = "模型状态：draft-草稿，training-训练中，trained-已训练，deployed-已部署，deprecated-已废弃")
    private String modelStatus;

    @TableField("prediction_period")
    @Schema(description = "预测周期：daily-日，weekly-周，monthly-月，quarterly-季度，yearly-年")
    private String predictionPeriod;

    @TableField("prediction_steps")
    @Schema(description = "预测步长（预测未来多少个周期）")
    private Integer predictionSteps;

    @TableField("merchant_id")
    @Schema(description = "关联商家 ID（为空表示平台级模型）")
    private Long merchantId;

    @TableField("creator_id")
    @Schema(description = "创建人 ID")
    private Long creatorId;

    @TableField("creator_name")
    @Schema(description = "创建人姓名")
    private String creatorName;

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
