package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 耗材库存实体
 * 用于记录医疗耗材、宠物用品等耗材的库存详情
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_consumable")
public class InventoryConsumable implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 耗材库存 ID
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
     * 耗材 ID
     */
    @TableField("consumable_id")
    private Integer consumableId;

    /**
     * 耗材名称
     */
    @TableField("consumable_name")
    private String consumableName;

    /**
     * 耗材分类
     */
    @TableField("category")
    private String category;

    /**
     * 耗材类型：medical-医疗耗材/daily-日常耗材
     */
    @TableField("consumable_type")
    private String consumableType;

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
     * 材质
     */
    @TableField("material")
    private String material;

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
     * 生产厂商
     */
    @TableField("manufacturer")
    private String manufacturer;

    /**
     * 产地
     */
    @TableField("production_area")
    private String productionArea;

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
     * 是否近效期
     */
    @TableField("is_near_expiry")
    private Boolean isNearExpiry;

    /**
     * 是否无菌
     */
    @TableField("is_sterile")
    private Boolean isSterile;

    /**
     * 灭菌方式
     */
    @TableField("sterilization_method")
    private String sterilizationMethod;

    /**
     * 储存条件
     */
    @TableField("storage_condition")
    private String storageCondition;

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
     * 是否一次性使用
     */
    @TableField("is_disposable")
    private Boolean isDisposable;

    /**
     * 注册证号
     */
    @TableField("registration_number")
    private String registrationNumber;

    /**
     * 产品标准号
     */
    @TableField("product_standard")
    private String productStandard;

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
