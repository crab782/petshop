package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 风控模型实体
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@TableName("risk_model")
@Schema(description = "风控模型")
public class RiskModel {
    @TableId(type = IdType.AUTO)
    @Schema(description = "ID")
    private Long id;

    @Schema(description = "模型名称")
    private String modelName;

    @Schema(description = "模型类型：transaction-交易，content-内容，qualification-资质，security-安全")
    private String modelType;

    @Schema(description = "模型版本")
    private String modelVersion;

    @Schema(description = "模型算法")
    private String algorithm;

    @Schema(description = "模型参数")
    private String parameters;

    @Schema(description = "模型文件路径")
    private String modelPath;

    @Schema(description = "模型准确率")
    private Double accuracy;

    @Schema(description = "模型召回率")
    private Double recall;

    @Schema(description = "模型 F1 分数")
    private Double f1Score;

    @Schema(description = "模型状态：training-训练中，active-激活，inactive-未激活，deprecated-已废弃")
    private String modelStatus;

    @Schema(description = "启用状态")
    private Boolean enabled;

    @Schema(description = "训练开始时间")
    private LocalDateTime trainingStartTime;

    @Schema(description = "训练结束时间")
    private LocalDateTime trainingEndTime;

    @Schema(description = "部署时间")
    private LocalDateTime deployTime;

    @Schema(description = "创建人 ID")
    private Long creatorId;

    @Schema(description = "更新人 ID")
    private Long updaterId;

    @Schema(description = "创建时间")
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createTime;

    @Schema(description = "更新时间")
    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updateTime;
}
