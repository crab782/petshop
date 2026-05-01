package com.petshop.entity.erp.purchase;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 采购订单实体
 * 用于记录采购订单的详细信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_purchase_order")
public class PurchaseOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 采购订单 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 采购订单号
     */
    @TableField("order_number")
    private String orderNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 采购类型：normal-普通采购/urgent-紧急采购/stock-补货采购
     */
    @TableField("purchase_type")
    private String purchaseType;

    /**
     * 采购方式：direct-直采/tender-招标/negotiation-议价
     */
    @TableField("purchase_method")
    private String purchaseMethod;

    /**
     * 订单状态：draft-草稿/pending-待审核/approved-已审核/sending-已发送/partial-部分入库/completed-已完成/cancelled-已取消
     */
    @TableField("status")
    private String status;

    /**
     * 供应商 ID
     */
    @TableField("supplier_id")
    private Integer supplierId;

    /**
     * 供应商名称
     */
    @TableField("supplier_name")
    private String supplierName;

    /**
     * 联系人
     */
    @TableField("contact_person")
    private String contactPerson;

    /**
     * 联系电话
     */
    @TableField("contact_phone")
    private String contactPhone;

    /**
     * 采购员 ID
     */
    @TableField("purchaser_id")
    private Integer purchaserId;

    /**
     * 采购员姓名
     */
    @TableField("purchaser_name")
    private String purchaserName;

    /**
     * 采购部门
     */
    @TableField("purchase_department")
    private String purchaseDepartment;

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
     * 已入库数量
     */
    @TableField("received_quantity")
    private Integer receivedQuantity;

    /**
     * 未入库数量
     */
    @TableField("unreceived_quantity")
    private Integer unreceivedQuantity;

    /**
     * 订单总金额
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
     * 折扣金额
     */
    @TableField("discount_amount")
    private BigDecimal discountAmount;

    /**
     * 运费
     */
    @TableField("freight")
    private BigDecimal freight;

    /**
     * 其他费用
     */
    @TableField("other_fee")
    private BigDecimal otherFee;

    /**
     * 应付总金额
     */
    @TableField("payable_amount")
    private BigDecimal payableAmount;

    /**
     * 已付金额
     */
    @TableField("paid_amount")
    private BigDecimal paidAmount;

    /**
     * 未付金额
     */
    @TableField("unpaid_amount")
    private BigDecimal unpaidAmount;

    /**
     * 付款方式
     */
    @TableField("payment_method")
    private String paymentMethod;

    /**
     * 付款账期（天）
     */
    @TableField("payment_term_days")
    private Integer paymentTermDays;

    /**
     * 期望交货日期
     */
    @TableField("expected_delivery_date")
    private LocalDateTime expectedDeliveryDate;

    /**
     * 实际交货日期
     */
    @TableField("actual_delivery_date")
    private LocalDateTime actualDeliveryDate;

    /**
     * 交货地址
     */
    @TableField("delivery_address")
    private String deliveryAddress;

    /**
     * 收货人
     */
    @TableField("receiver_name")
    private String receiverName;

    /**
     * 收货电话
     */
    @TableField("receiver_phone")
    private String receiverPhone;

    /**
     * 运输方式
     */
    @TableField("transport_method")
    private String transportMethod;

    /**
     * 物流公司
     */
    @TableField("logistics_company")
    private String logisticsCompany;

    /**
     * 物流单号
     */
    @TableField("logistics_number")
    private String logisticsNumber;

    /**
     * 要求日期
     */
    @TableField("required_date")
    private LocalDateTime requiredDate;

    /**
     * 订单来源：manual-手工生成/auto-自动生成
     */
    @TableField("order_source")
    private String orderSource;

    /**
     * 来源采购计划 ID
     */
    @TableField("source_plan_id")
    private Integer sourcePlanId;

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
     * 采购人 ID
     */
    @TableField("buyer_id")
    private Integer buyerId;

    /**
     * 采购人姓名
     */
    @TableField("buyer_name")
    private String buyerName;

    /**
     * 采购时间
     */
    @TableField("buy_time")
    private LocalDateTime buyTime;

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
     * 质量状态
     */
    @TableField("quality_status")
    private String qualityStatus;

    /**
     * 收货时间
     */
    @TableField("receipt_time")
    private LocalDateTime receiptTime;

    /**
     * 退款状态
     */
    @TableField("refund_status")
    private String refundStatus;

    /**
     * 退款原因
     */
    @TableField("refund_reason")
    private String refundReason;

    /**
     * 退款金额
     */
    @TableField("refund_amount")
    private BigDecimal refundAmount;
}
