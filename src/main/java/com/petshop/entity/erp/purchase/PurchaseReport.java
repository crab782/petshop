package com.petshop.entity.erp.purchase;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 采购报表实体
 * 用于记录采购统计报表数据
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_purchase_report")
public class PurchaseReport implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 报表 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 报表类型：daily-日报/weekly-周报/monthly-月报/quarterly-季报/yearly-年报
     */
    @TableField("report_type")
    private String reportType;

    /**
     * 报表名称
     */
    @TableField("report_name")
    private String reportName;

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
    @TableField("statistic_date")
    private LocalDateTime statisticDate;

    /**
     * 报表状态：draft-草稿/published-已发布/archived-已归档
     */
    @TableField("status")
    private String status;

    /**
     * 采购订单总数
     */
    @TableField("total_orders")
    private Integer totalOrders;

    /**
     * 已完成订单数
     */
    @TableField("completed_orders")
    private Integer completedOrders;

    /**
     * 进行中订单数
     */
    @TableField("processing_orders")
    private Integer processingOrders;

    /**
     * 已取消订单数
     */
    @TableField("cancelled_orders")
    private Integer cancelledOrders;

    /**
     * 采购总数量
     */
    @TableField("total_quantity")
    private Integer totalQuantity;

    /**
     * 采购总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 已入库金额
     */
    @TableField("received_amount")
    private BigDecimal receivedAmount;

    /**
     * 未入库金额
     */
    @TableField("unreceived_amount")
    private BigDecimal unreceivedAmount;

    /**
     * 入库率
     */
    @TableField("receive_rate")
    private BigDecimal receiveRate;

    /**
     * 采购退货数
     */
    @TableField("return_count")
    private Integer returnCount;

    /**
     * 采购退货金额
     */
    @TableField("return_amount")
    private BigDecimal returnAmount;

    /**
     * 退货率
     */
    @TableField("return_rate")
    private BigDecimal returnRate;

    /**
     * 合格采购金额
     */
    @TableField("qualified_amount")
    private BigDecimal qualifiedAmount;

    /**
     * 不合格采购金额
     */
    @TableField("unqualified_amount")
    private BigDecimal unqualifiedAmount;

    /**
     * 质量合格率
     */
    @TableField("quality_rate")
    private BigDecimal qualityRate;

    /**
     * 供应商总数
     */
    @TableField("total_suppliers")
    private Integer totalSuppliers;

    /**
     * 新增供应商数
     */
    @TableField("new_suppliers")
    private Integer newSuppliers;

    /**
     * 淘汰供应商数
     */
    @TableField("eliminated_suppliers")
    private Integer eliminatedSuppliers;

    /**
     * 合作供应商数
     */
    @TableField("cooperation_suppliers")
    private Integer cooperationSuppliers;

    /**
     * 采购员总数
     */
    @TableField("total_purchasers")
    private Integer totalPurchasers;

    /**
     * 人均采购金额
     */
    @TableField("avg_purchaser_amount")
    private BigDecimal avgPurchaserAmount;

    /**
     * 采购成本
     */
    @TableField("purchase_cost")
    private BigDecimal purchaseCost;

    /**
     * 运输成本
     */
    @TableField("transport_cost")
    private BigDecimal transportCost;

    /**
     * 其他成本
     */
    @TableField("other_cost")
    private BigDecimal otherCost;

    /**
     * 总成本
     */
    @TableField("total_cost")
    private BigDecimal totalCost;

    /**
     * 预算金额
     */
    @TableField("budget_amount")
    private BigDecimal budgetAmount;

    /**
     * 预算执行率
     */
    @TableField("budget_execution_rate")
    private BigDecimal budgetExecutionRate;

    /**
     * 是否超预算
     */
    @TableField("is_over_budget")
    private Boolean isOverBudget;

    /**
     * 超预算金额
     */
    @TableField("over_budget_amount")
    private BigDecimal overBudgetAmount;

    /**
     * 同期采购金额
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
     * 采购节约金额
     */
    @TableField("cost_saving_amount")
    private BigDecimal costSavingAmount;

    /**
     * 采购节约率
     */
    @TableField("cost_saving_rate")
    private BigDecimal costSavingRate;

    /**
     * 平均交货周期（天）
     */
    @TableField("avg_delivery_days")
    private Integer avgDeliveryDays;

    /**
     * 准时交货率
     */
    @TableField("on_time_delivery_rate")
    private BigDecimal onTimeDeliveryRate;

    /**
     * 紧急采购次数
     */
    @TableField("urgent_purchase_count")
    private Integer urgentPurchaseCount;

    /**
     * 紧急采购率
     */
    @TableField("urgent_purchase_rate")
    private BigDecimal urgentPurchaseRate;

    /**
     * 报表数据（JSON 格式存储详细数据）
     */
    @TableField("report_data")
    private String reportData;

    /**
     * 报表分析
     */
    @TableField("report_analysis")
    private String reportAnalysis;

    /**
     * 改进建议
     */
    @TableField("improvement_suggestion")
    private String improvementSuggestion;

    /**
     * 制表人 ID
     */
    @TableField("creator_id")
    private Integer creatorId;

    /**
     * 制表人姓名
     */
    @TableField("creator_name")
    private String creatorName;

    /**
     * 审核人 ID
     */
    @TableField("approver_id")
    private Integer approverId;

    /**
     * 审核人姓名
     */
    @TableField("approver_name")
    private String approverName;

    /**
     * 审核时间
     */
    @TableField("approve_time")
    private LocalDateTime approveTime;

    /**
     * 发布时间
     */
    @TableField("publish_time")
    private LocalDateTime publishTime;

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
