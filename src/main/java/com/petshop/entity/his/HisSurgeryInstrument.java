package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 手术器械实体类
 * 用于管理手术器械的库存和使用
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_surgery_instrument")
public class HisSurgeryInstrument {

    /**
     * 手术器械 ID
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
     * 器械类别（cutting-切割类，grasping-抓持类，retracting-牵开类，suturing-缝合类，other-其他）
     */
    @TableField("instrument_category")
    private String instrumentCategory;

    /**
     * 器械类型
     */
    @TableField("instrument_type")
    private String instrumentType;

    /**
     * 规格型号
     */
    @TableField("specification")
    private String specification;

    /**
     * 品牌
     */
    @TableField("brand")
    private String brand;

    /**
     * 生产商
     */
    @TableField("manufacturer")
    private String manufacturer;

    /**
     * 单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 库存数量
     */
    @TableField("stock_quantity")
    private Integer stockQuantity = 0;

    /**
     * 可用数量
     */
    @TableField("available_quantity")
    private Integer availableQuantity = 0;

    /**
     * 借用数量
     */
    @TableField("borrowed_quantity")
    private Integer borrowedQuantity = 0;

    /**
     * 维修数量
     */
    @TableField("repairing_quantity")
    private Integer repairingQuantity = 0;

    /**
     * 报废数量
     */
    @TableField("scrapped_quantity")
    private Integer scrappedQuantity = 0;

    /**
     * 最低库存预警值
     */
    @TableField("min_stock_warning")
    private Integer minStockWarning = 5;

    /**
     * 单价
     */
    @TableField("unit_price")
    private BigDecimal unitPrice;

    /**
     * 存放位置
     */
    @TableField("storage_location")
    private String storageLocation;

    /**
     * 状态（available-可用，in_use-使用中，repairing-维修中，scrapped-已报废）
     */
    @TableField("status")
    private String status = "available";

    /**
     * 是否一次性器械
     */
    @TableField("is_disposable")
    private Boolean isDisposable = false;

    /**
     * 是否无菌器械
     */
    @TableField("is_sterile")
    private Boolean isSterile = false;

    /**
     * 灭菌有效期
     */
    @TableField("sterile_expiry_date")
    private LocalDateTime sterileExpiryDate;

    /**
     * 上次消毒时间
     */
    @TableField("last_disinfection_time")
    private LocalDateTime lastDisinfectionTime;

    /**
     * 下次消毒时间
     */
    @TableField("next_disinfection_time")
    private LocalDateTime nextDisinfectionTime;

    /**
     * 上次维护时间
     */
    @TableField("last_maintenance_time")
    private LocalDateTime lastMaintenanceTime;

    /**
     * 下次维护时间
     */
    @TableField("next_maintenance_time")
    private LocalDateTime nextMaintenanceTime;

    /**
     * 器械图片
     */
    @TableField("image_url")
    private String imageUrl;

    /**
     * 使用说明
     */
    @TableField("usage_instruction")
    private String usageInstruction;

    /**
     * 注意事项
     */
    @TableField("precautions")
    private String precautions;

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
