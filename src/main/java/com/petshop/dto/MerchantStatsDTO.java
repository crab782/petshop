package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 商家统计 DTO
 */
@Data
@Schema(description = "商家统计信息")
public class MerchantStatsDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    @Schema(description = "商家 ID")
    private Integer merchantId;

    @Schema(description = "今日订单数")
    private Integer todayOrders;

    @Schema(description = "待处理预约数")
    private Integer pendingAppointments;

    @Schema(description = "今日收入")
    private BigDecimal todayRevenue;

    @Schema(description = "平均评分")
    private Double avgRating;

    @Schema(description = "总评价数")
    private Integer totalReviews;

    @Schema(description = "本月总收入")
    private BigDecimal monthRevenue;

    @Schema(description = "本月订单数")
    private Integer monthOrders;

    @Schema(description = "本月预约数")
    private Integer monthAppointments;

    @Schema(description = "本月完成数")
    private Integer monthCompleted;

    @Schema(description = "本月取消数")
    private Integer monthCancelled;

    @Schema(description = "取消率")
    private Double cancelRate;

    @Schema(description = "完成率")
    private Double completeRate;
}
