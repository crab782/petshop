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
@TableName("analytics_business_metrics")
public class AnalyticsBusinessMetrics implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("metric_date")
    private LocalDate metricDate;

    @TableField("metric_type")
    private String metricType;

    @TableField("shop_id")
    private Long shopId;

    @TableField("total_orders")
    private Integer totalOrders;

    @TableField("completed_orders")
    private Integer completedOrders;

    @TableField("cancelled_orders")
    private Integer cancelledOrders;

    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    @TableField("actual_revenue")
    private BigDecimal actualRevenue;

    @TableField("refund_amount")
    private BigDecimal refundAmount;

    @TableField("total_users")
    private Integer totalUsers;

    @TableField("new_users")
    private Integer newUsers;

    @TableField("active_users")
    private Integer activeUsers;

    @TableField("returning_users")
    private Integer returningUsers;

    @TableField("conversion_rate")
    private BigDecimal conversionRate;

    @TableField("avg_order_value")
    private BigDecimal avgOrderValue;

    @TableField("repurchase_rate")
    private BigDecimal repurchaseRate;

    @TableField("service_bookings")
    private Integer serviceBookings;

    @TableField("service_completed")
    private Integer serviceCompleted;

    @TableField("service_satisfaction")
    private BigDecimal serviceSatisfaction;

    @TableField("product_views")
    private Integer productViews;

    @TableField("product_sales")
    private Integer productSales;

    @TableField("extra_metrics")
    private String extraMetrics;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
