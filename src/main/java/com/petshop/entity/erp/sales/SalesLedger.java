package com.petshop.entity.erp.sales;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 销售台账实体
 * 用于记录销售流水账
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_sales_ledger")
public class SalesLedger implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 台账 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 台账日期
     */
    @TableField("ledger_date")
    private LocalDateTime ledgerDate;

    /**
     * 台账类型：sales-销售/return-退货/refund-退款/exchange-换货
     */
    @TableField("ledger_type")
    private String ledgerType;

    /**
     * 关联单据类型：order-订单/after_sales-售后
     */
    @TableField("related_doc_type")
    private String relatedDocType;

    /**
     * 关联单据 ID
     */
    @TableField("related_doc_id")
    private Integer relatedDocId;

    /**
     * 关联单据号
     */
    @TableField("related_doc_number")
    private String relatedDocNumber;

    /**
     * 商品 ID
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
     * 规格型号
     */
    @TableField("specification")
    private String specification;

    /**
     * 单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 数量（正数销售，负数退货）
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 成本单价
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 销售单价
     */
    @TableField("sale_price")
    private BigDecimal salePrice;

    /**
     * 销售金额
     */
    @TableField("sales_amount")
    private BigDecimal salesAmount;

    /**
     * 成本金额
     */
    @TableField("cost_amount")
    private BigDecimal costAmount;

    /**
     * 毛利金额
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
     * 应收金额
     */
    @TableField("receivable_amount")
    private BigDecimal receivableAmount;

    /**
     * 实收金额
     */
    @TableField("actual_amount")
    private BigDecimal actualAmount;

    /**
     * 支付方式：cash-现金/card-银行卡/wechat-微信/alipay-支付宝/credit-信用
     */
    @TableField("payment_method")
    private String paymentMethod;

    /**
     * 支付状态：unpaid-未支付/partial-部分支付/paid-已支付/refunded-已退款
     */
    @TableField("payment_status")
    private String paymentStatus;

    /**
     * 客户 ID
     */
    @TableField("customer_id")
    private Integer customerId;

    /**
     * 客户名称
     */
    @TableField("customer_name")
    private String customerName;

    /**
     * 客户类型：member-会员/non_member-非会员
     */
    @TableField("customer_type")
    private String customerType;

    /**
     * 会员等级
     */
    @TableField("member_level")
    private String memberLevel;

    /**
     * 积分
     */
    @TableField("points")
    private Integer points;

    /**
     * 使用积分
     */
    @TableField("used_points")
    private Integer usedPoints;

    /**
     * 获得积分
     */
    @TableField("earned_points")
    private Integer earnedPoints;

    /**
     * 销售员 ID
     */
    @TableField("salesman_id")
    private Integer salesmanId;

    /**
     * 销售员姓名
     */
    @TableField("salesman_name")
    private String salesmanName;

    /**
     * 销售部门
     */
    @TableField("sales_department")
    private String salesDepartment;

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
     * 出库单号
     */
    @TableField("out_record_number")
    private String outRecordNumber;

    /**
     * 入库单号
     */
    @TableField("in_record_number")
    private String inRecordNumber;

    /**
     * 业务摘要
     */
    @TableField("business_summary")
    private String businessSummary;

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
