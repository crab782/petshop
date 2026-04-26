package com.petshop.entity.erp.finance;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 成本核算实体
 * 用于记录成本核算信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_finance_cost")
public class FinanceCost implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 成本核算 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 核算单号
     */
    @TableField("cost_number")
    private String costNumber;

    /**
     * 核算类型：product-产品成本/operation-运营成本/project-项目成本/department-部门成本
     */
    @TableField("cost_type")
    private String costType;

    /**
     * 核算周期开始日期
     */
    @TableField("period_start_date")
    private LocalDateTime periodStartDate;

    /**
     * 核算周期结束日期
     */
    @TableField("period_end_date")
    private LocalDateTime periodEndDate;

    /**
     * 核算日期
     */
    @TableField("cost_date")
    private LocalDateTime costDate;

    /**
     * 核算状态：draft-草稿/pending-待审核/approved-已审核
     */
    @TableField("status")
    private String status;

    /**
     * 商品 ID（产品成本时）
     */
    @TableField("product_id")
    private Integer productId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 商品分类
     */
    @TableField("category")
    private String category;

    /**
     * 直接材料成本
     */
    @TableField("direct_material_cost")
    private BigDecimal directMaterialCost;

    /**
     * 直接人工成本
     */
    @TableField("direct_labor_cost")
    private BigDecimal directLaborCost;

    /**
     * 制造费用
     */
    @TableField("manufacturing_overhead")
    private BigDecimal manufacturingOverhead;

    /**
     * 生产成本合计
     */
    @TableField("total_production_cost")
    private BigDecimal totalProductionCost;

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
     * 仓储成本
     */
    @TableField("storage_cost")
    private BigDecimal storageCost;

    /**
     * 损耗成本
     */
    @TableField("loss_cost")
    private BigDecimal lossCost;

    /**
     * 包装成本
     */
    @TableField("packaging_cost")
    private BigDecimal packagingCost;

    /**
     * 人工成本
     */
    @TableField("labor_cost")
    private BigDecimal laborCost;

    /**
     * 管理费用
     */
    @TableField("management_expense")
    private BigDecimal managementExpense;

    /**
     * 销售费用
     */
    @TableField("sales_expense")
    private BigDecimal salesExpense;

    /**
     * 财务费用
     */
    @TableField("finance_expense")
    private BigDecimal financeExpense;

    /**
     * 研发费用
     */
    @TableField("rd_expense")
    private BigDecimal rdExpense;

    /**
     * 其他费用
     */
    @TableField("other_expense")
    private BigDecimal otherExpense;

    /**
     * 成本总额
     */
    @TableField("total_cost")
    private BigDecimal totalCost;

    /**
     * 单位成本
     */
    @TableField("unit_cost")
    private BigDecimal unitCost;

    /**
     * 数量
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 成本分摊方法：average-平均法/weighted-加权平均法/fifo-先进先出法
     */
    @TableField("allocation_method")
    private String allocationMethod;

    /**
     * 成本差异
     */
    @TableField("cost_variance")
    private BigDecimal costVariance;

    /**
     * 成本差异率
     */
    @TableField("cost_variance_rate")
    private BigDecimal costVarianceRate;

    /**
     * 差异分析
     */
    @TableField("variance_analysis")
    private String varianceAnalysis;

    /**
     * 成本控制措施
     */
    @TableField("cost_control_measure")
    private String costControlMeasure;

    /**
     * 核算人 ID
     */
    @TableField("calculator_id")
    private Integer calculatorId;

    /**
     * 核算人姓名
     */
    @TableField("calculator_name")
    private String calculatorName;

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
