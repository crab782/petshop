package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 服务统计 DTO
 */
@Data
public class ServiceStatisticsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 服务 ID
     */
    private Integer serviceId;

    /**
     * 服务名称
     */
    private String serviceName;

    /**
     * 统计日期
     */
    private java.time.LocalDate statisticsDate;

    /**
     * 统计周期：day/week/month/year
     */
    private String period;

    /**
     * 服务预约次数
     */
    private Integer appointmentCount;

    /**
     * 服务完成次数
     */
    private Integer completedCount;

    /**
     * 服务取消次数
     */
    private Integer cancelledCount;

    /**
     * 服务总收入
     */
    private BigDecimal totalRevenue;

    /**
     * 平均服务评分
     */
    private Double averageRating;

    /**
     * 总评价数
     */
    private Integer reviewCount;

    /**
     * 好评数（4-5 星）
     */
    private Integer positiveReviews;

    /**
     * 中评数（3 星）
     */
    private Integer neutralReviews;

    /**
     * 差评数（1-2 星）
     */
    private Integer negativeReviews;

    /**
     * 好评率（%）
     */
    private Double positiveRate;

    /**
     * 服务时长（分钟）
     */
    private Integer duration;

    /**
     * 服务价格
     */
    private BigDecimal price;

    /**
     * 服务收藏数
     */
    private Integer favoriteCount;

    /**
     * 服务浏览数
     */
    private Integer viewCount;

    /**
     * 收藏转化率（%）
     */
    private Double favoriteConversionRate;

    /**
     * 下单转化率（%）
     */
    private Double orderConversionRate;

    /**
     * 环比增长率（%）
     */
    private Double growthRate;

    /**
     * 创建时间
     */
    private java.time.LocalDateTime createdAt;
}
