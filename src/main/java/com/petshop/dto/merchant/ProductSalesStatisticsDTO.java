package com.petshop.dto.merchant;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

/**
 * 商品销售统计 DTO
 */
@Data
public class ProductSalesStatisticsDTO implements Serializable {
    private static final long serialVersionUID = 1L;

    /**
     * 商品 ID
     */
    private Integer productId;

    /**
     * 商品名称
     */
    private String productName;

    /**
     * 商品图片
     */
    private String productImage;

    /**
     * 统计日期
     */
    private java.time.LocalDate statisticsDate;

    /**
     * 统计周期：day/week/month/year
     */
    private String period;

    /**
     * 销售数量
     */
    private Integer salesCount;

    /**
     * 销售金额
     */
    private BigDecimal salesAmount;

    /**
     * 订单数
     */
    private Integer orderCount;

    /**
     * 退货数量
     */
    private Integer returnCount;

    /**
     * 退货金额
     */
    private BigDecimal returnAmount;

    /**
     * 退货率（%）
     */
    private Double returnRate;

    /**
     * 平均售价
     */
    private BigDecimal averagePrice;

    /**
     * 成本金额
     */
    private BigDecimal costAmount;

    /**
     * 利润金额
     */
    private BigDecimal profitAmount;

    /**
     * 利润率（%）
     */
    private Double profitRate;

    /**
     * 商品评分
     */
    private Double rating;

    /**
     * 评价数
     */
    private Integer reviewCount;

    /**
     * 好评率（%）
     */
    private Double positiveRate;

    /**
     * 收藏数
     */
    private Integer favoriteCount;

    /**
     * 浏览数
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
     * 当前库存
     */
    private Integer currentStock;

    /**
     * 库存预警状态
     */
    private Boolean isStockWarning;

    /**
     * 环比增长率（%）
     */
    private Double growthRate;

    /**
     * 销量排名
     */
    private Integer salesRank;

    /**
     * 创建时间
     */
    private java.time.LocalDateTime createdAt;
}
