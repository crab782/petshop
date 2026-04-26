package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 药品入库实体类
 * 用于管理药品的入库记录
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_drug_inbound")
public class HisDrugInbound {

    /**
     * 药品入库 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 入库单号
     */
    @TableField("inbound_number")
    private String inboundNumber;

    /**
     * 药品 ID
     */
    @TableField("drug_id")
    private Long drugId;

    /**
     * 药品名称
     */
    @TableField("drug_name")
    private String drugName;

    /**
     * 药品规格
     */
    @TableField("specification")
    private String specification;

    /**
     * 药品单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 生产批号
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
     * 入库数量
     */
    @TableField("inbound_quantity")
    private Integer inboundQuantity = 0;

    /**
     * 进货单价
     */
    @TableField("purchase_price")
    private BigDecimal purchasePrice;

    /**
     * 入库金额
     */
    @TableField("inbound_amount")
    private BigDecimal inboundAmount;

    /**
     * 供应商 ID
     */
    @TableField("supplier_id")
    private Long supplierId;

    /**
     * 供应商名称
     */
    @TableField("supplier_name")
    private String supplierName;

    /**
     * 供应商联系人
     */
    @TableField("supplier_contact")
    private String supplierContact;

    /**
     * 供应商电话
     */
    @TableField("supplier_phone")
    private String supplierPhone;

    /**
     * 采购单号
     */
    @TableField("purchase_order_number")
    private String purchaseOrderNumber;

    /**
     * 入库类型（purchase-采购入库，return-退货入库，transfer-调拨入库，other-其他入库）
     */
    @TableField("inbound_type")
    private String inboundType;

    /**
     * 入库仓库
     */
    @TableField("warehouse")
    private String warehouse;

    /**
     * 存放位置
     */
    @TableField("storage_location")
    private String storageLocation;

    /**
     * 验收人 ID
     */
    @TableField("inspector_id")
    private Long inspectorId;

    /**
     * 验收人姓名
     */
    @TableField("inspector_name")
    private String inspectorName;

    /**
     * 验收时间
     */
    @TableField("inspection_time")
    private LocalDateTime inspectionTime;

    /**
     * 验收结果（qualified-合格，unqualified-不合格）
     */
    @TableField("inspection_result")
    private String inspectionResult;

    /**
     * 不合格原因
     */
    @TableField("unqualified_reason")
    private String unqualifiedReason;

    /**
     * 入库人 ID
     */
    @TableField("operator_id")
    private Long operatorId;

    /**
     * 入库人姓名
     */
    @TableField("operator_name")
    private String operatorName;

    /**
     * 入库时间
     */
    @TableField("inbound_time")
    private LocalDateTime inboundTime;

    /**
     * 状态（pending-待验收，completed-已完成，cancelled-已取消）
     */
    @TableField("status")
    private String status = "pending";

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
     * 创建人 ID
     */
    @TableField("created_by")
    private Long createdBy;

    /**
     * 是否删除
     */
    @TableField("is_deleted")
    @TableLogic
    private Boolean isDeleted = false;
}
