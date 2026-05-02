package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 宠物服务实体类
 * 支持多种服务类型：寄养、训练、出行、殡葬等
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("service")
public class PetService implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("name")
    private String name;

    @TableField("description")
    private String description;

    @TableField("price")
    private BigDecimal price;

    @TableField("duration")
    private Integer duration;

    @TableField("category")
    private String category;

    @TableField("image")
    private String image;

    @TableField("status")
    private String status = "enabled";

    @TableField("service_type")
    private String serviceType;

    @TableField("max_capacity")
    private Integer maxCapacity;

    @TableField("available_capacity")
    private Integer availableCapacity;

    @TableField("distance")
    private Double distance;

    @TableField("requirements")
    private String requirements;

    @TableField("equipment")
    private String equipment;

    @TableField("cancellation_policy")
    private String cancellationPolicy;

    @TableField("cancellation_fee_rate")
    private BigDecimal cancellationFeeRate;

    @TableField("booking_rules")
    private String bookingRules;

    @TableField("base_price")
    private BigDecimal basePrice;

    @TableField("member_price")
    private BigDecimal memberPrice;

    @TableField("time_period_prices")
    private String timePeriodPrices;

    @TableField("advance_booking_hours")
    private Integer advanceBookingHours;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
    
    @TableField(exist = false)
    private Merchant merchant;
}
