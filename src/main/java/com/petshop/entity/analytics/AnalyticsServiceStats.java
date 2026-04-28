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
@TableName("analytics_service_stats")
public class AnalyticsServiceStats implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("stat_date")
    private LocalDate statDate;

    @TableField("service_id")
    private Long serviceId;

    @TableField("service_name")
    private String serviceName;

    @TableField("category_id")
    private Long categoryId;

    @TableField("shop_id")
    private Long shopId;

    @TableField("view_count")
    private Integer viewCount;

    @TableField("booking_count")
    private Integer bookingCount;

    @TableField("completed_count")
    private Integer completedCount;

    @TableField("cancel_count")
    private Integer cancelCount;

    @TableField("no_show_count")
    private Integer noShowCount;

    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    @TableField("avg_rating")
    private BigDecimal avgRating;

    @TableField("review_count")
    private Integer reviewCount;

    @TableField("avg_duration")
    private Integer avgDuration;

    @TableField("on_time_rate")
    private BigDecimal onTimeRate;

    @TableField("customer_satisfaction")
    private BigDecimal customerSatisfaction;

    @TableField("repeat_booking_rate")
    private BigDecimal repeatBookingRate;

    @TableField("peak_hours")
    private String peakHours;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
