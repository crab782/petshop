package com.petshop.entity.erp.sales;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 销售分析实体
 * 用于记录销售分析数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_sales_analysis")
public class SalesAnalysis implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 分析 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 分析类型：product-商品/category-分类/customer-客户/region-区域/channel-渠道
     */
    @TableField("analysis_type")
    private String analysisType;

    /**
     * 分析周期开始日期
     */
    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    /**
     * 分析周期结束日期
     */
    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    /**
     * 分析日期
     */
    @TableField("analysis_date")
    private LocalDateTime analysisDate;

    /**
     * 分析对象 ID
     */
    @TableField("analysis_object_id")
    private Integer analysisObjectId;

    /**
     * 分析对象名称
     */
    @TableField("analysis_object_name")
    private String analysisObjectName;

    /**
     * 销售数量
     */
    @TableField("sales_quantity")
    private Integer salesQuantity;

    /**
     * 销售金额
     */
    @TableField("sales_amount")
    private BigDecimal salesAmount;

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
     * 销售占比
     */
    @TableField("sales_proportion")
    private BigDecimal salesProportion;

    /**
     * 毛利占比
     */
    @TableField("profit_proportion")
    private BigDecimal profitProportion;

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
     * 趋势分析：rising-上升/stable-平稳/declining-下降
     */
    @TableField("trend_analysis")
    private String trendAnalysis;

    /**
     * 趋势斜率
     */
    @TableField("trend_slope")
    private BigDecimal trendSlope;

    /**
     * 季节性指数
     */
    @TableField("seasonality_index")
    private BigDecimal seasonalityIndex;

    /**
     * 客户数量
     */
    @TableField("customer_count")
    private Integer customerCount;

    /**
     * 新增客户数量
     */
    @TableField("new_customer_count")
    private Integer newCustomerCount;

    /**
     * 流失客户数量
     */
    @TableField("lost_customer_count")
    private Integer lostCustomerCount;

    /**
     * 客户留存率
     */
    @TableField("customer_retention_rate")
    private BigDecimal customerRetentionRate;

    /**
     * 平均购买频次
     */
    @TableField("avg_purchase_frequency")
    private BigDecimal avgPurchaseFrequency;

    /**
     * 平均购买间隔（天）
     */
    @TableField("avg_purchase_interval")
    private Integer avgPurchaseInterval;

    /**
     * 客单价
     */
    @TableField("avg_customer_amount")
    private BigDecimal avgCustomerAmount;

    /**
     * 件单价
     */
    @TableField("avg_item_price")
    private BigDecimal avgItemPrice;

    /**
     * 连带率（件数/订单数）
     */
    @TableField("conversion_rate")
    private BigDecimal conversionRate;

    /**
     * 转化率
     */
    @TableField("cross_sell_rate")
    private BigDecimal crossSellRate;

    /**
     * 库存周转率
     */
    @TableField("inventory_turnover_rate")
    private BigDecimal inventoryTurnoverRate;

    /**
     * 库存周转天数
     */
    @TableField("inventory_turnover_days")
    private Integer inventoryTurnoverDays;

    /**
     * 畅销指数
     */
    @TableField("hot_sale_index")
    private BigDecimal hotSaleIndex;

    /**
     * 滞销指数
     */
    @TableField("slow_sale_index")
    private BigDecimal slowSaleIndex;

    /**
     * 生命周期阶段：introduction-导入期/growth-成长期/maturity-成熟期/decline-衰退期
     */
    @TableField("lifecycle_stage")
    private String lifecycleStage;

    /**
     * ABC 分类：A-重点/B-一般/C-次要
     */
    @TableField("abc_classification")
    private String abcClassification;

    /**
     * 波士顿矩阵分类：star-明星/cash_cow-现金牛/question-问题/dog-瘦狗
     */
    @TableField("bcg_classification")
    private String bcgClassification;

    /**
     * 分析结论
     */
    @TableField("analysis_conclusion")
    private String analysisConclusion;

    /**
     * 存在问题
     */
    @TableField("existing_problems")
    private String existingProblems;

    /**
     * 改进建议
     */
    @TableField("improvement_suggestion")
    private String improvementSuggestion;

    /**
     * 行动计划
     */
    @TableField("action_plan")
    private String actionPlan;

    /**
     * 分析人 ID
     */
    @TableField("analyst_id")
    private Integer analystId;

    /**
     * 分析人姓名
     */
    @TableField("analyst_name")
    private String analystName;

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
