package com.petshop.dto.bi;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 区域异常数据
 */
@Data
@Schema(description = "区域异常数据")
public class RegionAnomalyDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    @Schema(description = "异常 ID")
    private Long id;

    @Schema(description = "区域 ID")
    private String regionCode;

    @Schema(description = "区域名称")
    private String regionName;

    @Schema(description = "异常类型")
    private String anomalyType;

    @Schema(description = "异常指标")
    private String metricName;

    @Schema(description = "异常值")
    private BigDecimal anomalyValue;

    @Schema(description = "正常值范围")
    private String normalRange;

    @Schema(description = "偏离度")
    private BigDecimal deviationRate;

    @Schema(description = "异常级别")
    private String anomalyLevel;

    @Schema(description = "异常描述")
    private String description;

    @Schema(description = "检测时间")
    private LocalDateTime detectTime;

    @Schema(description = "是否已处理")
    private Boolean isHandled;

    @Schema(description = "处理人")
    private String handler;

    @Schema(description = "处理时间")
    private LocalDateTime handleTime;

    @Schema(description = "处理备注")
    private String handleRemark;
}
