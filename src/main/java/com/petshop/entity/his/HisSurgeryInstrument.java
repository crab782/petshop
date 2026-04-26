package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * HIS 手术器械实体类
 * 用于管理手术器械的库存、使用和维护
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_surgery_instrument")
public class HisSurgeryInstrument {

    /**
     * 器械 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 器械编号
     */
    @TableField("instrument_number")
    private String instrumentNumber;

    /**
     * 器械名称
     */
    @TableField("instrument_name")
    private String instrumentName;

    /**
     * 器械类别（cutting-切割类，grasping-抓持类，retracting-牵开类，clamping-夹持类，suturing-缝合类，other-其他）
     */
    @TableField("instrument_category")
    private String instrumentCategory;

    /**
     * 器械类型
     */
    @TableField("instrument_type")
    private String instrumentType;

    /**
     * 器械规格
     */
    @TableField("specification")
    private String specification;

    /**
     * 器械型号
     */
    @TableField("model")
    private String model;

    /**
     * 生产厂家
     */
    @TableField("manufacturer")
    private String manufacturer;

    /**
     * 供应商
     */
    @TableField("supplier")
    private String supplier;

    /**
     * 单位（个，套，包）
     */
    @TableField("unit")
    private String unit;

    /**
     * 当前库存数量
     */
    @TableField("stock_quantity")
    private Integer stockQuantity = 0;

    /**
     * 最小库存预警值
     */
    @TableField("min_stock_warning")
    private Integer minStockWarning = 10;

    /**
     * 最大库存值
     */
    @TableField("max_stock")
    private Integer maxStock = 100;

    /**
     * 单价
     */
    @TableField("unit_price")
    private BigDecimal unitPrice;

    /**
     * 总价值
     */
    @TableField("total_value")
    private BigDecimal totalValue;

    /**
     * 存放位置
     */
    @TableField("storage_location")
    private String storageLocation;

    /**
     * 储存条件
     */
    @TableField("storage_condition")
    private String storageCondition;

    /**
     * 灭菌方式（autoclave-高压蒸汽，ethylene_oxide-环氧乙烷，radiation-辐射，chemical-化学）
     */
    @TableField("sterilization_method")
    private String sterilizationMethod;

    /**
     * 灭菌有效期（天）
     */
    @TableField("sterile_validity_days")
    private Integer sterileValidityDays = 30;

    /**
     * 是否一次性使用
     */
    @TableField("is_disposable")
    private Boolean isDisposable = false;

    /**
     * 可重复使用次数
     */
    @TableField("reusable_times")
    private Integer reusableTimes;

    /**
     * 已使用次数
     */
    @TableField("used_times")
    private Integer usedTimes = 0;

    /**
     * 器械状态（available-可用，in_use-使用中，maintenance-维护中，repairing-维修中，scrapped-已报废，lost-丢失）
     */
    @TableField("status")
    private String status = "available";

    /**
     * 是否无菌包装
     */
    @TableField("is_sterile_packaged")
    private Boolean isSterilePackaged = false;

    /**
     * 生产日期
     */
    @TableField("production_date")
    private LocalDate productionDate;

    /**
     * 有效期
     */
    @TableField("expiry_date")
    private LocalDate expiryDate;

    /**
     * 购入日期
     */
    @TableField("purchase_date")
    private LocalDate purchaseDate;

    /**
     * 启用日期
     */
    @TableField("activation_date")
    private LocalDate activationDate;

    /**
     * 上次维护日期
     */
    @TableField("last_maintenance_date")
    private LocalDate lastMaintenanceDate;

    /**
     * 下次维护日期
     */
    @TableField("next_maintenance_date")
    private LocalDate nextMaintenanceDate;

    /**
     * 上次消毒时间
     */
    @TableField("last_disinfection_time")
    private LocalDateTime lastDisinfectionTime;

    /**
     * 器械图片 URL
     */
    @TableField("image_url")
    private String imageUrl;

    /**
     * 使用说明
     */
    @TableField("usage_instructions")
    private String usageInstructions;

    /**
     * 维护说明
     */
    @TableField("maintenance_instructions")
    private String maintenanceInstructions;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 当前借用人 ID
     */
    @TableField("current_borrower_id")
    private Long currentBorrowerId;

    /**
     * 当前借用人姓名
     */
    @TableField("current_borrower_name")
    private String currentBorrowerName;

    /**
     * 借用时间
     */
    @TableField("borrowed_at")
    private LocalDateTime borrowedAt;

    /**
     * 预计归还时间
     */
    @TableField("expected_return_time")
    private LocalDateTime expectedReturnTime;

    /**
     * 报废原因
     */
    @TableField("scrap_reason")
    private String scrapReason;

    /**
     * 报废时间
     */
    @TableField("scrapped_at")
    private LocalDateTime scrappedAt;

    /**
     * 报废人 ID
     */
    @TableField("scrapped_by")
    private Long scrappedBy;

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
