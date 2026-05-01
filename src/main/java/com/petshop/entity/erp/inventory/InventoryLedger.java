package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存台账实体
 * 用于记录库存变动流水账
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_ledger")
public class InventoryLedger implements Serializable {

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
     * 变动前余额
     */
    @TableField("before_balance")
    private Integer beforeBalance;

    /**
     * 变动后余额
     */
    @TableField("after_balance")
    private Integer afterBalance;

    /**
     * 源单号
     */
    @TableField("source_no")
    private String sourceNo;

    /**
     * 库存 ID
     */
    @TableField("inventory_id")
    private Integer inventoryId;

    /**
     * 库存类型：product-商品/medicine-药品/consumable-耗材
     */
    @TableField("inventory_type")
    private String inventoryType;

    /**
     * 业务 ID
     */
    @TableField("business_id")
    private Integer businessId;

    /**
     * 名称
     */
    @TableField("name")
    private String name;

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
     * 变动类型：in-入库/out-出库/adjust-调整/transfer-调拨/check-盘点/return-退货
     */
    @TableField("change_type")
    private String changeType;

    /**
     * 变动子类型
     */
    @TableField("change_sub_type")
    private String changeSubType;

    /**
     * 变动前数量
     */
    @TableField("before_quantity")
    private Integer beforeQuantity;

    /**
     * 变动数量（正数增加，负数减少）
     */
    @TableField("change_quantity")
    private Integer changeQuantity;

    /**
     * 变动后数量
     */
    @TableField("after_quantity")
    private Integer afterQuantity;

    /**
     * 变动前可用数量
     */
    @TableField("before_available_quantity")
    private Integer beforeAvailableQuantity;

    /**
     * 变动可用数量
     */
    @TableField("change_available_quantity")
    private Integer changeAvailableQuantity;

    /**
     * 变动后可用数量
     */
    @TableField("after_available_quantity")
    private Integer afterAvailableQuantity;

    /**
     * 变动前锁定数量
     */
    @TableField("before_locked_quantity")
    private Integer beforeLockedQuantity;

    /**
     * 变动锁定数量
     */
    @TableField("change_locked_quantity")
    private Integer changeLockedQuantity;

    /**
     * 变动后锁定数量
     */
    @TableField("after_locked_quantity")
    private Integer afterLockedQuantity;

    /**
     * 成本单价
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 变动前金额
     */
    @TableField("before_amount")
    private BigDecimal beforeAmount;

    /**
     * 变动金额
     */
    @TableField("change_amount")
    private BigDecimal changeAmount;

    /**
     * 变动后金额
     */
    @TableField("after_amount")
    private BigDecimal afterAmount;

    /**
     * 关联单据类型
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
     * 库区 ID
     */
    @TableField("zone_id")
    private Integer zoneId;

    /**
     * 货架 ID
     */
    @TableField("shelf_id")
    private Integer shelfId;

    /**
     * 库位 ID
     */
    @TableField("location_id")
    private Integer locationId;

    /**
     * 批次号
     */
    @TableField("batch_number")
    private String batchNumber;

    /**
     * 操作人员 ID
     */
    @TableField("operator_id")
    private Integer operatorId;

    /**
     * 操作人员姓名
     */
    @TableField("operator_name")
    private String operatorName;

    /**
     * 操作时间
     */
    @TableField("operate_time")
    private LocalDateTime operateTime;

    /**
     * 变动原因
     */
    @TableField("change_reason")
    private String changeReason;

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
