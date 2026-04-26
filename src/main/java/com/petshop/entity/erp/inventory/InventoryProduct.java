package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商品库存实体
 * 用于记录商品的库存详情
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_product")
public class InventoryProduct implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 商品库存 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 库存 ID
     */
    @TableField("inventory_id")
    private Integer inventoryId;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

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
     * 品牌
     */
    @TableField("brand")
    private String brand;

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
     * 锁定库存数量
     */
    @TableField("locked_quantity")
    private Integer lockedQuantity;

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
     * 库存总金额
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
     * 条形码
     */
    @TableField("barcode")
    private String barcode;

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
     * 最低库存预警值
     */
    @TableField("min_stock_warning")
    private Integer minStockWarning;

    /**
     * 最高库存预警值
     */
    @TableField("max_stock_warning")
    private Integer maxStockWarning;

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
