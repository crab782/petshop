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
 * 采购订单表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("purchase_order")
public class PurchaseOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 采购订单 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 采购订单号
     */
    @TableField("order_no")
    private String orderNo;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 供应商 ID
     */
    @TableField("supplier_id")
    private Long supplierId;

    /**
     * 订单类型：1-正常采购，2-紧急采购，3-补货采购
     */
    @TableField("order_type")
    private Integer orderType;

    /**
     * 采购商品 ID
     */
    @TableField("product_id")
    private Long productId;

    /**
     * 采购商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 采购数量
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 采购单价
     */
    @TableField("unit_price")
    private BigDecimal unitPrice;

    /**
     * 采购总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 折扣金额
     */
    @TableField("discount_amount")
    private BigDecimal discountAmount;

    /**
     * 实际支付金额
     */
    @TableField("actual_amount")
    private BigDecimal actualAmount;

    /**
     * 期望交货日期
     */
    @TableField("expected_delivery_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime expectedDeliveryDate;

    /**
     * 实际交货日期
     */
    @TableField("actual_delivery_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime actualDeliveryDate;

    /**
     * 交货地址
     */
    @TableField("delivery_address")
    private String deliveryAddress;

    /**
     * 收货人姓名
     */
    @TableField("receiver_name")
    private String receiverName;

    /**
     * 收货人电话
     */
    @TableField("receiver_phone")
    private String receiverPhone;

    /**
     * 订单状态：0-待确认，1-已确认，2-配货中，3-已发货，4-已收货，5-已完成，6-已取消
     */
    @TableField("order_status")
    private Integer orderStatus;

    /**
     * 支付状态：0-未支付，1-部分支付，2-已支付
     */
    @TableField("payment_status")
    private Integer paymentStatus;

    /**
     * 支付方式：1-银行转账，2-在线支付，3-货到付款，4-月结
     */
    @TableField("payment_method")
    private Integer paymentMethod;

    /**
     * 支付时间
     */
    @TableField("payment_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime paymentTime;

    /**
     * 物流单号
     */
    @TableField("logistics_no")
    private String logisticsNo;

    /**
     * 物流公司
     */
    @TableField("logistics_company")
    private String logisticsCompany;

    /**
     * 验收状态：0-待验收，1-验收中，2-验收合格，3-验收不合格
     */
    @TableField("acceptance_status")
    private Integer acceptanceStatus;

    /**
     * 验收人
     */
    @TableField("acceptance_by")
    private String acceptanceBy;

    /**
     * 验收时间
     */
    @TableField("acceptance_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime acceptanceTime;

    /**
     * 验收备注
     */
    @TableField("acceptance_remark")
    private String acceptanceRemark;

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
