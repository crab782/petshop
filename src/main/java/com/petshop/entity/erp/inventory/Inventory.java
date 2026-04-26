package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存主表实体
 * 用于记录各类商品、药品、耗材的库存总量
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory")
public class Inventory implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 库存 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 库存类型：product-商品/medicine-药品/consumable-耗材
     */
    @TableField("inventory_type")
    private String inventoryType;

    /**
     * 关联业务 ID（商品 ID/药品 ID/耗材 ID）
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
     * 当前库存数量
     */
    @TableField("current_quantity")
    private Integer currentQuantity;

    /**
     * 可用库存数量
     */
    @TableField("available_quantity")
    private Integer availableQuantity;

    /**
     * 锁定库存数量（已预订未出库）
     */
    @TableField("locked_quantity")
    private Integer lockedQuantity;

    /**
     * 成本单价
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 库存总金额（成本价*当前数量）
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 仓库 ID
     */
    @TableField("warehouse_id")
    private Integer warehouseId;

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
     * 是否近效期
     */
    @TableField("is_near_expiry")
    private Boolean isNearExpiry;

    /**
     * 库存状态：normal-正常/warning-预警/shortage-短缺/expired-过期
     */
    @TableField("status")
    private String status;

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
