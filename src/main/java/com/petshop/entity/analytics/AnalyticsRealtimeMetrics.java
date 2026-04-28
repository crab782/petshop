package com.petshop.entity.analytics;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("analytics_realtime_metrics")
public class AnalyticsRealtimeMetrics implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("metric_key")
    private String metricKey;

    @TableField("metric_value")
    private BigDecimal metricValue;

    @TableField("metric_unit")
    private String metricUnit;

    @TableField("trend_direction")
    private String trendDirection;

    @TableField("trend_percentage")
    private BigDecimal trendPercentage;

    @TableField("previous_value")
    private BigDecimal previousValue;

    @TableField("data_time")
    private LocalDateTime dataTime;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
