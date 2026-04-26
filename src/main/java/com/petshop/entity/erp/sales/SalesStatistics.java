package com.petshop.entity.erp.sales;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 销售统计实体
 * 用于记录销售统计数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_sales_statistics")
public class SalesStatistics implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 统计 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 统计类型：daily-日报/weekly-周报/monthly-月报/quarterly-季报/yearly-年报
     */
    @TableField("statistics_type")
    private String statisticsType;

    /**
     * 统计维度：product-商品/category-分类/merchant-商家/region-区域
     */
    @TableField("statistics_dimension")
    private String statisticsDimension;

    /**
     * 统计周期开始日期
     */
    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    /**
     * 统计周期结束日期
     */
    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    /**
     * 统计日期
     */
    @TableField("statistics_date")
    private LocalDateTime statisticsDate;

    /**
     * 商品 ID（按商品统计时）
     */
    @TableField("product_id")
    private Integer productId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 商品分类 ID
     */
    @TableField("category_id")
    private Integer categoryId;

    /**
     * 商品分类名称
     */
    @TableField("category_name")
    private String categoryName;

    /**
     * 商家 ID（按商家统计时）
     */
    @TableField("statistics_merchant_id")
    private Integer statisticsMerchantId;

    /**
     * 商家名称
     */
    @TableField("statistics_merchant_name")
    private String statisticsMerchantName;

    /**
     * 区域
     */
    @TableField("region")
    private String region;

    /**
     * 订单总数
     */
    @TableField("total_orders")
    private Integer totalOrders;

    /**
     * 已完成订单数
     */
    @TableField("completed_orders")
    private Integer completedOrders;

    /**
     * 已取消订单数
     */
    @TableField("cancelled_orders")
    private Integer cancelledOrders;

    /**
     * 销售总数量
     */
    @TableField("total_quantity")
    private Integer totalQuantity;

    /**
     * 销售总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 订单平均金额
     */
    @TableField("avg_order_amount")
    private BigDecimal avgOrderAmount;

    /**
     * 客单价
     */
    @TableField("avg_customer_amount")
    private BigDecimal avgCustomerAmount;

    /**
     * 购买客户数
     */
    @TableField("total_customers")
    private Integer totalCustomers;

    /**
     * 新增客户数
     */
    @TableField("new_customers")
    private Integer newCustomers;

    /**
     * 回购客户数
     */
    @TableField("repeat_customers")
    private Integer repeatCustomers;

    /**
     * 回购率
     */
    @TableField("repeat_rate")
    private BigDecimal repeatRate;

    /**
     * 销售成本
     */
    @TableField("sales_cost")
    private BigDecimal salesCost;

    /**
     * 销售毛利
     */
    @TableField("gross_profit")
    private BigDecimal grossProfit;

    /**
     * 毛利率
     */
    @TableField("gross_profit_rate")
    private BigDecimal grossProfitRate;

    /**
     * 折扣金额
     */
    @TableField("discount_amount")
    private BigDecimal discountAmount;

    /**
     * 优惠金额
     */
    @TableField("promotion_amount")
    private BigDecimal promotionAmount;

    /**
     * 运费金额
     */
    @TableField("freight_amount")
    private BigDecimal freightAmount;

    /**
     * 退货数量
     */
    @TableField("return_quantity")
    private Integer returnQuantity;

    /**
     * 退货金额
     */
    @TableField("return_amount")
    private BigDecimal returnAmount;

    /**
     * 退货率
     */
    @TableField("return_rate")
    private BigDecimal returnRate;

    /**
     * 退款数量
     */
    @TableField("refund_quantity")
    private Integer refundQuantity;

    /**
     * 退款金额
     */
    @TableField("refund_amount")
    private BigDecimal refundAmount;

    /**
     * 退款率
     */
    @TableField("refund_rate")
    private BigDecimal refundRate;

    /**
     * 同期销售金额
     */
    @TableField("same_period_amount")
    private BigDecimal samePeriodAmount;

    /**
     * 同比增长率
     */
    @TableField("yoy_growth_rate")
    private BigDecimal yoyGrowthRate;

    /**
     * 环比增长率
     */
    @TableField("mom_growth_rate")
    private BigDecimal momGrowthRate;

    /**
     * 目标销售金额
     */
    @TableField("target_amount")
    private BigDecimal targetAmount;

    /**
     * 目标完成率
     */
    @TableField("target_completion_rate")
    private BigDecimal targetCompletionRate;

    /**
     * 排名
     */
    @TableField("ranking")
    private Integer ranking;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
