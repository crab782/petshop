package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.DecimalMin;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 服务质量监控实体
 * 用于监控和统计商家的服务质量数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_service_quality_monitor")
@Schema(description = "服务质量监控实体")
public class PmsServiceQualityMonitor implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "监控 ID")
    private Integer id;

    @NotNull(message = "商家 ID 不能为空")
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    @TableField("service_id")
    @Schema(description = "服务 ID")
    private Integer serviceId;

    @NotNull(message = "监控日期不能为空")
    @TableField("monitor_date")
    @Schema(description = "监控日期")
    private LocalDate monitorDate;

    @DecimalMin(value = "0.00", message = "平均评分不能小于 0")
    @TableField("avg_rating")
    @Schema(description = "平均评分")
    private BigDecimal avgRating;

    @TableField("total_orders")
    @Schema(description = "总订单数")
    private Integer totalOrders;

    @DecimalMin(value = "0.00", message = "完成率不能小于 0")
    @TableField("completion_rate")
    @Schema(description = "完成率")
    private BigDecimal completionRate;

    @TableField("complaint_count")
    @Schema(description = "投诉次数")
    private Integer complaintCount;

    @TableField("response_time_avg")
    @Schema(description = "平均响应时间（分钟）")
    private Integer responseTimeAvg;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
