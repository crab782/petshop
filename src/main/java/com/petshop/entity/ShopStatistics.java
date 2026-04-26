package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 店铺统计表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("shop_statistics")
public class ShopStatistics implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("merchant_id")
    private Long merchantId;

    @TableField("statistics_date")
    private LocalDateTime statisticsDate;

    @TableField("statistics_type")
    private String statisticsType;

    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    @TableField("total_orders")
    private Integer totalOrders;

    @TableField("total_appointments")
    private Integer totalAppointments;

    @TableField("total_customers")
    private Integer totalCustomers;

    @TableField("new_customers")
    private Integer newCustomers;

    @TableField("total_services")
    private Integer totalServices;

    @TableField("total_products")
    private Integer totalProducts;

    @TableField("avg_order_value")
    private BigDecimal avgOrderValue;

    @TableField("completion_rate")
    private Double completionRate;

    @TableField("satisfaction_rate")
    private Double satisfactionRate;

    @TableField("extra_data")
    private String extraData;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
