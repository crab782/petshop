package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 货架实体
 * 用于记录仓库货架信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_warehouse_shelf")
public class WarehouseShelf implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 货架 ID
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
     * 库区 ID
     */
    @TableField("zone_id")
    private Integer zoneId;

    /**
     * 库区名称
     */
    @TableField("zone_name")
    private String zoneName;

    /**
     * 货架编号
     */
    @TableField("shelf_code")
    private String shelfCode;

    /**
     * 货架名称
     */
    @TableField("shelf_name")
    private String shelfName;

    /**
     * 货架类型：light-轻型货架/heavy-重型货架/mezzanine-阁楼式货架/cantilever-悬臂式货架/shuttle-穿梭式货架
     */
    @TableField("shelf_type")
    private String shelfType;

    /**
     * 货架状态：active-启用/inactive-停用/maintenance-维护中
     */
    @TableField("status")
    private String status;

    /**
     * 货架组号
     */
    @TableField("shelf_group")
    private String shelfGroup;

    /**
     * 排号
     */
    @TableField("row_number")
    private String rowNumber;

    /**
     * 列号
     */
    @TableField("column_number")
    private String columnNumber;

    /**
     * 层数
     */
    @TableField("layers")
    private Integer layers;

    /**
     * 每层库位数
     */
    @TableField("locations_per_layer")
    private Integer locationsPerLayer;

    /**
     * 总库位数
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
     * 长度（米）
     */
    @TableField("length")
    private BigDecimal length;

    /**
     * 宽度（米）
     */
    @TableField("width")
    private BigDecimal width;

    /**
     * 高度（米）
     */
    @TableField("height")
    private BigDecimal height;

    /**
     * 承重（千克）
     */
    @TableField("load_capacity")
    private BigDecimal loadCapacity;

    /**
     * 每层承重（千克）
     */
    @TableField("layer_load_capacity")
    private BigDecimal layerLoadCapacity;

    /**
     * 自重（千克）
     */
    @TableField("self_weight")
    private BigDecimal selfWeight;

    /**
     * 材质
     */
    @TableField("material")
    private String material;

    /**
     * 颜色
     */
    @TableField("color")
    private String color;

    /**
     * 生产厂家
     */
    @TableField("manufacturer")
    private String manufacturer;

    /**
     * 品牌
     */
    @TableField("brand")
    private String brand;

    /**
     * 型号
     */
    @TableField("model")
    private String model;

    /**
     * 购置日期
     */
    @TableField("purchase_date")
    private LocalDateTime purchaseDate;

    /**
     * 启用日期
     */
    @TableField("enable_date")
    private LocalDateTime enableDate;

    /**
     * 保修期限（月）
     */
    @TableField("warranty_period")
    private Integer warrantyPeriod;

    /**
     * 保修到期日期
     */
    @TableField("warranty_expiry_date")
    private LocalDateTime warrantyExpiryDate;

    /**
     * 供应商
     */
    @TableField("supplier")
    private String supplier;

    /**
     * 购置金额
     */
    @TableField("purchase_amount")
    private BigDecimal purchaseAmount;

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
     * 存储策略
     */
    @TableField("storage_strategy")
    private String storageStrategy;

    /**
     * 货架说明
     */
    @TableField("description")
    private String description;

    /**
     * 货架图片
     */
    @TableField("images")
    private String images;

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
