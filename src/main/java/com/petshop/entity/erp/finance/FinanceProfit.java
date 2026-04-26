package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 利润分析实体
 * 用于记录利润分析数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_profit")
public class FinanceProfit implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("analysis_number")
    private String analysisNumber;

    @TableField("analysis_type")
    private String analysisType;

    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    @TableField("analysis_date")
    private LocalDateTime analysisDate;

    @TableField("status")
    private String status;

    @TableField("product_id")
    private Integer productId;

    @TableField("product_name")
    private String productName;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("category_name")
    private String categoryName;

    @TableField("sales_amount")
    private BigDecimal salesAmount;

    @TableField("sales_cost")
    private BigDecimal salesCost;

    @TableField("gross_profit")
    private BigDecimal grossProfit;

    @TableField("gross_profit_rate")
    private BigDecimal grossProfitRate;

    @TableField("operating_expense")
    private BigDecimal operatingExpense;

    @TableField("operating_profit")
    private BigDecimal operatingProfit;

    @TableField("operating_profit_rate")
    private BigDecimal operatingProfitRate;

    @TableField("non_operating_income")
    private BigDecimal nonOperatingIncome;

    @TableField("non_operating_expense")
    private BigDecimal nonOperatingExpense;

    @TableField("total_profit")
    private BigDecimal totalProfit;

    @TableField("income_tax")
    private BigDecimal incomeTax;

    @TableField("net_profit")
    private BigDecimal netProfit;

    @TableField("net_profit_rate")
    private BigDecimal netProfitRate;

    @TableField("same_period_profit")
    private BigDecimal samePeriodProfit;

    @TableField("yoy_growth_rate")
    private BigDecimal yoyGrowthRate;

    @TableField("mom_growth_rate")
    private BigDecimal momGrowthRate;

    @TableField("target_profit")
    private BigDecimal targetProfit;

    @TableField("target_completion_rate")
    private BigDecimal targetCompletionRate;

    @TableField("profit_contribution_rate")
    private BigDecimal profitContributionRate;

    @TableField("break_even_point")
    private BigDecimal breakEvenPoint;

    @TableField("safety_margin")
    private BigDecimal safetyMargin;

    @TableField("profit_analysis")
    private String profitAnalysis;

    @TableField("improvement_suggestion")
    private String improvementSuggestion;

    @TableField("analyst_id")
    private Integer analystId;

    @TableField("analyst_name")
    private String analystName;

    @TableField("remark")
    private String remark;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
