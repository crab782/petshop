package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 数据异常记录实体
 * 用于记录数据异常情况
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_data_anomaly")
@Schema(description = "数据异常记录")
public class RiskDataAnomaly implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 异常类型
     */
    @TableField("anomaly_type")
    @Schema(description = "异常类型：volume/frequency/pattern/time/source/integrity")
    private String anomalyType;

    /**
     * 数据类型
     */
    @TableField("data_type")
    @Schema(description = "数据类型")
    private String dataType;

    /**
     * 实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "实体 ID")
    private Integer entityId;

    /**
     * 异常描述
     */
    @TableField("anomaly_description")
    @Schema(description = "异常描述")
    private String anomalyDescription;

    /**
     * 基准值
     */
    @TableField("baseline_value")
    @Schema(description = "基准值")
    private BigDecimal baselineValue;

    /**
     * 实际值
     */
    @TableField("actual_value")
    @Schema(description = "实际值")
    private BigDecimal actualValue;

    /**
     * 偏差率（%）
     */
    @TableField("deviation")
    @Schema(description = "偏差率（%）")
    private BigDecimal deviation;

    /**
     * 风险等级
     */
    @TableField("risk_level")
    @Schema(description = "风险等级：low/medium/high/critical")
    private String riskLevel;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/investigating/resolved/false_positive")
    private String status;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
