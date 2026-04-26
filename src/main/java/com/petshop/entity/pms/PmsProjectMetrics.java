package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 项目指标实体
 * 用于统计和跟踪运营项目的各项指标数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_project_metrics")
@Schema(description = "项目指标实体")
public class PmsProjectMetrics implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "指标 ID")
    private Integer id;

    @NotNull(message = "项目 ID 不能为空")
    @TableField("project_id")
    @Schema(description = "所属项目 ID")
    private Integer projectId;

    @NotNull(message = "指标日期不能为空")
    @TableField("metric_date")
    @Schema(description = "指标日期")
    private LocalDate metricDate;

    @NotBlank(message = "指标名称不能为空")
    @Size(max = 100, message = "指标名称长度不能超过 100 个字符")
    @TableField("metric_name")
    @Schema(description = "指标名称（如：参与人数、转化率、ROI 等）")
    private String metricName;

    @NotNull(message = "指标值不能为空")
    @TableField("metric_value")
    @Schema(description = "指标值")
    private BigDecimal metricValue;

    @Size(max = 50, message = "单位长度不能超过 50 个字符")
    @TableField("unit")
    @Schema(description = "指标单位（如：人、%、元等）")
    private String unit;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
