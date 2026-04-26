package com.petshop.entity.erp.purchase;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 采购验收实体
 * 用于记录采购商品的验收信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_purchase_check")
public class PurchaseCheck implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 验收 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 验收单号
     */
    @TableField("check_number")
    private String checkNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 采购订单 ID
     */
    @TableField("purchase_order_id")
    private Integer purchaseOrderId;

    /**
     * 采购订单号
     */
    @TableField("purchase_order_number")
    private String purchaseOrderNumber;

    /**
     * 入库单 ID
     */
    @TableField("in_record_id")
    private Integer inRecordId;

    /**
     * 入库单号
     */
    @TableField("in_record_number")
    private String inRecordNumber;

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
     * 验收类型：normal-正常验收/urgent-紧急验收/partial-部分验收
     */
    @TableField("check_type")
    private String checkType;

    /**
     * 验收状态：pending-待验收/checking-验收中/qualified-合格/unqualified-不合格/partial-部分合格
     */
    @TableField("status")
    private String status;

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
     * 采购数量
     */
    @TableField("purchase_quantity")
    private Integer purchaseQuantity;

    /**
     * 实收数量
     */
    @TableField("actual_quantity")
    private Integer actualQuantity;

    /**
     * 合格数量
     */
    @TableField("qualified_quantity")
    private Integer qualifiedQuantity;

    /**
     * 不合格数量
     */
    @TableField("unqualified_quantity")
    private Integer unqualifiedQuantity;

    /**
     * 短缺数量
     */
    @TableField("shortage_quantity")
    private Integer shortageQuantity;

    /**
     * 溢余数量
     */
    @TableField("overplus_quantity")
    private Integer overplusQuantity;

    /**
     * 采购单价
     */
    @TableField("purchase_price")
    private BigDecimal purchasePrice;

    /**
     * 验收总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 批次号
     */
    @TableField("batch_number")
    private String batchNumber;

    /**
     * 生产日期
     */
    @TableField("production_date")
    private LocalDateTime productionDate;

    /**
     * 有效期至
     */
    @TableField("expiry_date")
    private LocalDateTime expiryDate;

    /**
     * 剩余有效期天数
     */
    @TableField("remaining_days")
    private Integer remainingDays;

    /**
     * 验收方式：full-全检/sampling-抽检
     */
    @TableField("check_method")
    private String checkMethod;

    /**
     * 抽样比例
     */
    @TableField("sampling_rate")
    private BigDecimal samplingRate;

    /**
     * 验收标准
     */
    @TableField("check_standard")
    private String checkStandard;

    /**
     * 验收项目
     */
    @TableField("check_items")
    private String checkItems;

    /**
     * 验收结果说明
     */
    @TableField("check_result_desc")
    private String checkResultDesc;

    /**
     * 不合格原因
     */
    @TableField("unqualified_reason")
    private String unqualifiedReason;

    /**
     * 处理方式：return-退货/exchange-换货/discount-折让/scrap-报废
     */
    @TableField("handle_method")
    private String handleMethod;

    /**
     * 处理说明
     */
    @TableField("handle_description")
    private String handleDescription;

    /**
     * 验收人 ID
     */
    @TableField("checker_id")
    private Integer checkerId;

    /**
     * 验收人姓名
     */
    @TableField("checker_name")
    private String checkerName;

    /**
     * 验收时间
     */
    @TableField("check_time")
    private LocalDateTime checkTime;

    /**
     * 复核人 ID
     */
    @TableField("reviewer_id")
    private Integer reviewerId;

    /**
     * 复核人姓名
     */
    @TableField("reviewer_name")
    private String reviewerName;

    /**
     * 复核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 复核意见
     */
    @TableField("review_opinion")
    private String reviewOpinion;

    /**
     * 供应商确认
     */
    @TableField("supplier_confirm")
    private Boolean supplierConfirm;

    /**
     * 供应商确认时间
     */
    @TableField("supplier_confirm_time")
    private LocalDateTime supplierConfirmTime;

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
