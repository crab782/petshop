package com.petshop.entity.erp.purchase;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 采购计划实体
 * 用于记录采购计划的详细信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_purchase_plan")
public class PurchasePlan implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 采购计划 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 采购计划号
     */
    @TableField("plan_number")
    private String planNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 计划类型：regular-常规计划/temporary-临时计划/urgent-紧急计划
     */
    @TableField("plan_type")
    private String planType;

    /**
     * 计划状态：draft-草稿/pending-待审核/approved-已审核/rejected-已拒绝/executing-执行中/completed-已完成/cancelled-已取消
     */
    @TableField("status")
    private String status;

    /**
     * 计划名称
     */
    @TableField("plan_name")
    private String planName;

    /**
     * 采购部门
     */
    @TableField("purchase_department")
    private String purchaseDepartment;

    /**
     * 负责人 ID
     */
    @TableField("person_in_charge_id")
    private Integer personInChargeId;

    /**
     * 负责人姓名
     */
    @TableField("person_in_charge_name")
    private String personInChargeName;

    /**
     * 仓库 ID
     */
    @TableField("warehouse_id")
    private Integer warehouseId;

    /**
     * 仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

    /**
     * 计划开始日期
     */
    @TableField("start_date")
    private LocalDateTime startDate;

    /**
     * 计划结束日期
     */
    @TableField("end_date")
    private LocalDateTime endDate;

    /**
     * 商品总数
     */
    @TableField("total_items")
    private Integer totalItems;

    /**
     * 采购总数量
     */
    @TableField("total_quantity")
    private Integer totalQuantity;

    /**
     * 计划总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 已执行金额
     */
    @TableField("executed_amount")
    private BigDecimal executedAmount;

    /**
     * 未执行金额
     */
    @TableField("unexecuted_amount")
    private BigDecimal unexecutedAmount;

    /**
     * 完成比例
     */
    @TableField("completion_rate")
    private BigDecimal completionRate;

    /**
     * 优先级：low-低/medium-中/high-高/urgent-紧急
     */
    @TableField("priority")
    private String priority;

    /**
     * 采购原因
     */
    @TableField("purchase_reason")
    private String purchaseReason;

    /**
     * 计划说明
     */
    @TableField("plan_description")
    private String planDescription;

    /**
     * 要求到货日期
     */
    @TableField("required_delivery_date")
    private LocalDateTime requiredDeliveryDate;

    /**
     * 交货地址
     */
    @TableField("delivery_address")
    private String deliveryAddress;

    /**
     * 预算编号
     */
    @TableField("budget_number")
    private String budgetNumber;

    /**
     * 预算金额
     */
    @TableField("budget_amount")
    private BigDecimal budgetAmount;

    /**
     * 是否超预算
     */
    @TableField("is_over_budget")
    private Boolean isOverBudget;

    /**
     * 超预算说明
     */
    @TableField("over_budget_reason")
    private String overBudgetReason;

    /**
     * 建议供应商 ID
     */
    @TableField("recommended_supplier_id")
    private Integer recommendedSupplierId;

    /**
     * 建议供应商名称
     */
    @TableField("recommended_supplier_name")
    private String recommendedSupplierName;

    /**
     * 申请人 ID
     */
    @TableField("applicant_id")
    private Integer applicantId;

    /**
     * 申请人姓名
     */
    @TableField("applicant_name")
    private String applicantName;

    /**
     * 申请时间
     */
    @TableField("apply_time")
    private LocalDateTime applyTime;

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
     * 审核意见
     */
    @TableField("approve_opinion")
    private String approveOpinion;

    /**
     * 计划编号
     */
    @TableField("plan_no")
    private String planNo;

    /**
     * 拒绝原因
     */
    @TableField("reject_reason")
    private String rejectReason;

    /**
     * 拒绝时间
     */
    @TableField("reject_time")
    private LocalDateTime rejectTime;

    /**
     * 执行时间
     */
    @TableField("execute_time")
    private LocalDateTime executeTime;

    /**
     * 取消原因
     */
    @TableField("cancel_reason")
    private String cancelReason;

    /**
     * 取消时间
     */
    @TableField("cancelled_time")
    private LocalDateTime cancelledTime;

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
