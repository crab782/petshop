package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 财务报表表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("financial_statement")
public class FinancialStatement implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 报表 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 报表类型：1-日报，2-周报，3-月报，4-季报，5-年报
     */
    @TableField("statement_type")
    private Integer statementType;

    /**
     * 报表名称
     */
    @TableField("statement_name")
    private String statementName;

    /**
     * 报表周期开始日期
     */
    @TableField("period_start_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime periodStartDate;

    /**
     * 报表周期结束日期
     */
    @TableField("period_end_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime periodEndDate;

    /**
     * 服务订单总数
     */
    @TableField("service_order_count")
    private Integer serviceOrderCount;

    /**
     * 服务订单总金额
     */
    @TableField("service_order_amount")
    private BigDecimal serviceOrderAmount;

    /**
     * 商品订单总数
     */
    @TableField("product_order_count")
    private Integer productOrderCount;

    /**
     * 商品订单总金额
     */
    @TableField("product_order_amount")
    private BigDecimal productOrderAmount;

    /**
     * 订单总金额
     */
    @TableField("total_order_amount")
    private BigDecimal totalOrderAmount;

    /**
     * 退款订单总数
     */
    @TableField("refund_order_count")
    private Integer refundOrderCount;

    /**
     * 退款总金额
     */
    @TableField("total_refund_amount")
    private BigDecimal totalRefundAmount;

    /**
     * 实际收入总额
     */
    @TableField("total_revenue")
    private BigDecimal totalRevenue;

    /**
     * 佣金收入
     */
    @TableField("commission_revenue")
    private BigDecimal commissionRevenue;

    /**
     * 广告收入
     */
    @TableField("advertising_revenue")
    private BigDecimal advertisingRevenue;

    /**
     * 会员收入
     */
    @TableField("membership_revenue")
    private BigDecimal membershipRevenue;

    /**
     * 其他收入
     */
    @TableField("other_revenue")
    private BigDecimal otherRevenue;

    /**
     * 平台运营成本
     */
    @TableField("operating_cost")
    private BigDecimal operatingCost;

    /**
     * 营销支出
     */
    @TableField("marketing_expense")
    private BigDecimal marketingExpense;

    /**
     * 人力成本
     */
    @TableField("labor_cost")
    private BigDecimal laborCost;

    /**
     * 税费支出
     */
    @TableField("tax_expense")
    private BigDecimal taxExpense;

    /**
     * 其他支出
     */
    @TableField("other_expense")
    private BigDecimal otherExpense;

    /**
     * 总支出
     */
    @TableField("total_expense")
    private BigDecimal totalExpense;

    /**
     * 净利润
     */
    @TableField("net_profit")
    private BigDecimal netProfit;

    /**
     * 利润率（百分比）
     */
    @TableField("profit_rate")
    private BigDecimal profitRate;

    /**
     * 环比增长率（百分比）
     */
    @TableField("growth_rate")
    private BigDecimal growthRate;

    /**
     * 同比增长率（百分比）
     */
    @TableField("yoy_growth_rate")
    private BigDecimal yoyGrowthRate;

    /**
     * 报表状态：0-草稿，1-已生成，2-已审核，3-已发布
     */
    @TableField("statement_status")
    private Integer statementStatus;

    /**
     * 生成人 ID
     */
    @TableField("generated_by")
    private Long generatedBy;

    /**
     * 生成时间
     */
    @TableField("generated_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime generatedTime;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    private Long auditorId;

    /**
     * 审核时间
     */
    @TableField("audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    /**
     * 报表文件 URL
     */
    @TableField("statement_file")
    private String statementFile;

    /**
     * 导出文件路径
     */
    @TableField("export_path")
    private String exportPath;

    /**
     * 导出时间
     */
    @TableField("export_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime exportTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
