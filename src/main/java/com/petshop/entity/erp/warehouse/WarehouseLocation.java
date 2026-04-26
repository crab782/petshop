package com.petshop.entity.erp.warehouse;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存定位实体
 * 用于记录仓库库位信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_warehouse_location")
public class WarehouseLocation implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 库位 ID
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
     * 货架 ID
     */
    @TableField("shelf_id")
    private Integer shelfId;

    /**
     * 货架名称
     */
    @TableField("shelf_name")
    private String shelfName;

    /**
     * 库位编号
     */
    @TableField("location_code")
    private String locationCode;

    /**
     * 库位名称
     */
    @TableField("location_name")
    private String locationName;

    /**
     * 库位编码（完整编码：仓库 - 库区 - 货架 - 库位）
     */
    @TableField("full_code")
    private String fullCode;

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
     * 层号
     */
    @TableField("layer_number")
    private String layerNumber;

    /**
     * 格号
     */
    @TableField("grid_number")
    private String gridNumber;

    /**
     * 库位类型：storage-存储位/picking-拣货位/temp-临时位/defective-次品位
     */
    @TableField("location_type")
    private String locationType;

    /**
     * 库位状态：empty-空闲/occupied-已占用/locked-锁定/maintenance-维护中
     */
    @TableField("status")
    private String status;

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
     * 体积（立方米）
     */
    @TableField("volume")
    private BigDecimal volume;

    /**
     * 承重（千克）
     */
    @TableField("load_capacity")
    private BigDecimal loadCapacity;

    /**
     * 当前库存数量
     */
    @TableField("current_quantity")
    private Integer currentQuantity;

    /**
     * 最大库存数量
     */
    @TableField("max_quantity")
    private Integer maxQuantity;

    /**
     * 最小库存数量
     */
    @TableField("min_quantity")
    private Integer minQuantity;

    /**
     * 库存使用率
     */
    @TableField("quantity_usage_rate")
    private BigDecimal quantityUsageRate;

    /**
     * 存储商品 ID
     */
    @TableField("product_id")
    private Integer productId;

    /**
     * 存储商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 存储商品分类
     */
    @TableField("category")
    private String category;

    /**
     * 批次号
     */
    @TableField("batch_number")
    private String batchNumber;

    /**
     * 是否混放
     */
    @TableField("allow_mix")
    private Boolean allowMix;

    /**
     * 是否先进先出
     */
    @TableField("is_fifo")
    private Boolean isFifo;

    /**
     * 是否零拣库位
     */
    @TableField("is_picking_location")
    private Boolean isPickingLocation;

    /**
     * 拣货优先级（数字越小优先级越高）
     */
    @TableField("picking_priority")
    private Integer pickingPriority;

    /**
     * 上架优先级（数字越小优先级越高）
     */
    @TableField("putaway_priority")
    private Integer putawayPriority;

    /**
     * 温度要求
     */
    @TableField("temperature_requirement")
    private String temperatureRequirement;

    /**
     * 湿度要求
     */
    @TableField("humidity_requirement")
    private String humidityRequirement;

    /**
     * 特殊要求
     */
    @TableField("special_requirement")
    private String specialRequirement;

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
     * 上次盘点时间
     */
    @TableField("last_check_time")
    private LocalDateTime lastCheckTime;

    /**
     * 上次入库时间
     */
    @TableField("last_in_time")
    private LocalDateTime lastInTime;

    /**
     * 上次出库时间
     */
    @TableField("last_out_time")
    private LocalDateTime lastOutTime;

    /**
     * 库位标签
     */
    @TableField("location_label")
    private String locationLabel;

    /**
     * 条形码
     */
    @TableField("barcode")
    private String barcode;

    /**
     * 二维码
     */
    @TableField("qr_code")
    private String qrCode;

    /**
     * RFID 标签
     */
    @TableField("rfid_tag")
    private String rfidTag;

    /**
     * 库位图片
     */
    @TableField("images")
    private String images;

    /**
     * 库位说明
     */
    @TableField("description")
    private String description;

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
