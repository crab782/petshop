package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 仓库分区实体
 * 用于记录仓库内部区域划分信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_warehouse_zone")
public class WarehouseZone implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 库区 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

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
     * 库区编号
     */
    @TableField("zone_code")
    private String zoneCode;

    /**
     * 库区名称
     */
    @TableField("zone_name")
    private String zoneName;

    /**
     * 库区类型：storage-存储区/picking-拣货区/packing-打包区/shipping-发货区/receiving-收货区/inspection-质检区/return-退货区/defective-次品区
     */
    @TableField("zone_type")
    private String zoneType;

    /**
     * 库区状态：active-启用/inactive-停用
     */
    @TableField("status")
    private String status;

    /**
     * 所在楼层
     */
    @TableField("floor")
    private String floor;

    /**
     * 库区面积（平方米）
     */
    @TableField("area")
    private BigDecimal area;

    /**
     * 使用面积（平方米）
     */
    @TableField("used_area")
    private BigDecimal usedArea;

    /**
     * 可用面积（平方米）
     */
    @TableField("available_area")
    private BigDecimal availableArea;

    /**
     * 使用率
     */
    @TableField("usage_rate")
    private BigDecimal usageRate;

    /**
     * 货架总数
     */
    @TableField("total_shelves")
    private Integer totalShelves;

    /**
     * 已用货架数
     */
    @TableField("used_shelves")
    private Integer usedShelves;

    /**
     * 可用货架数
     */
    @TableField("available_shelves")
    private Integer availableShelves;

    /**
     * 库位总数
     */
    @TableField("total_locations")
    private Integer totalLocations;

    /**
     * 已用库位数
     */
    @TableField("used_locations")
    private Integer usedLocations;

    /**
     * 可用库位数
     */
    @TableField("available_locations")
    private Integer availableLocations;

    /**
     * 库位使用率
     */
    @TableField("location_usage_rate")
    private BigDecimal locationUsageRate;

    /**
     * 存储容量（件）
     */
    @TableField("storage_capacity")
    private Integer storageCapacity;

    /**
     * 当前库存量（件）
     */
    @TableField("current_stock")
    private Integer currentStock;

    /**
     * 库存容量使用率
     */
    @TableField("stock_usage_rate")
    private BigDecimal stockUsageRate;

    /**
     * 温度要求（最低温度）
     */
    @TableField("min_temperature")
    private BigDecimal minTemperature;

    /**
     * 温度要求（最高温度）
     */
    @TableField("max_temperature")
    private BigDecimal maxTemperature;

    /**
     * 湿度要求（最低湿度）
     */
    @TableField("min_humidity")
    private BigDecimal minHumidity;

    /**
     * 湿度要求（最高湿度）
     */
    @TableField("max_humidity")
    private BigDecimal maxHumidity;

    /**
     * 是否冷链区
     */
    @TableField("is_cold_chain")
    private Boolean isColdChain;

    /**
     * 是否恒温区
     */
    @TableField("is_constant_temperature")
    private Boolean isConstantTemperature;

    /**
     * 是否危险品区
     */
    @TableField("is_dangerous")
    private Boolean isDangerous;

    /**
     * 是否特殊管理区
     */
    @TableField("is_special_management")
    private Boolean isSpecialManagement;

    /**
     * 适用商品类型
     */
    @TableField("apply_product_types")
    private String applyProductTypes;

    /**
     * 适用商品分类
     */
    @TableField("apply_categories")
    private String applyCategories;

    /**
     * 存储策略：fifo-先进先出/lifo-后进先出/fefo-先过期先出
     */
    @TableField("storage_strategy")
    private String storageStrategy;

    /**
     * 拣货策略：by_order-按单拣货/batch-批量拣货/zone-分区拣货
     */
    @TableField("picking_strategy")
    private String pickingStrategy;

    /**
     * 补货策略：manual-人工补货/auto-自动补货
     */
    @TableField("replenishment_strategy")
    private String replenishmentStrategy;

    /**
     * 补货点
     */
    @TableField("replenishment_point")
    private Integer replenishmentPoint;

    /**
     * 补货量
     */
    @TableField("replenishment_quantity")
    private Integer replenishmentQuantity;

    /**
     * 负责人 ID
     */
    @TableField("person_in_charge_id")
    private Integer personInChargeId;

    /**
     * 负责人姓名
     */
    @TableField("person_in_charge_name")
    private String personInChargeName;

    /**
     * 负责人电话
     */
    @TableField("person_in_charge_phone")
    private String personInChargePhone;

    /**
     * 库区说明
     */
    @TableField("description")
    private String description;

    /**
     * 库区布局图
     */
    @TableField("layout_image")
    private String layoutImage;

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
