package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 药品库存实体类
 * 用于管理药品的库存批次信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_drug_inventory")
public class HisDrugInventory {

    /**
     * 药品库存 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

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
     * 出库数量
     */
    @TableField("outbound_quantity")
    private Integer outboundQuantity = 0;

    /**
     * 当前库存数量
     */
    @TableField("current_quantity")
    private Integer currentQuantity = 0;

    /**
     * 锁定数量
     */
    @TableField("locked_quantity")
    private Integer lockedQuantity = 0;

    /**
     * 可用数量
     */
    @TableField("available_quantity")
    private Integer availableQuantity = 0;

    /**
     * 进货单价
     */
    @TableField("purchase_price")
    private BigDecimal purchasePrice;

    /**
     * 零售单价
     */
    @TableField("retail_price")
    private BigDecimal retailPrice;

    /**
     * 库存金额（按进货价计算）
     */
    @TableField("inventory_amount")
    private BigDecimal inventoryAmount;

    /**
     * 存放位置
     */
    @TableField("storage_location")
    private String storageLocation;

    /**
     * 贮存条件
     */
    @TableField("storage_condition")
    private String storageCondition;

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
     * 入库单 ID
     */
    @TableField("inbound_order_id")
    private Long inboundOrderId;

    /**
     * 状态（normal-正常，lock-锁定，expire-过期，damage-损坏）
     */
    @TableField("status")
    private String status = "normal";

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
     * 更新人 ID
     */
    @TableField("updated_by")
    private Long updatedBy;

    /**
     * 是否删除
     */
    @TableField("is_deleted")
    @TableLogic
    private Boolean isDeleted = false;
}
