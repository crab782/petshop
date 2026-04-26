package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 药品库存实体
 * 用于记录药品的库存详情（包含 GSP 管理要求）
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_medicine")
public class InventoryMedicine implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 药品库存 ID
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
     * 药品 ID
     */
    @TableField("medicine_id")
    private Integer medicineId;

    /**
     * 药品名称
     */
    @TableField("medicine_name")
    private String medicineName;

    /**
     * 通用名称
     */
    @TableField("generic_name")
    private String genericName;

    /**
     * 英文名称
     */
    @TableField("english_name")
    private String englishName;

    /**
     * 拼音简码
     */
    @TableField("pinyin_code")
    private String pinyinCode;

    /**
     * 剂型
     */
    @TableField("dosage_form")
    private String dosageForm;

    /**
     * 规格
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
     * 零售价格
     */
    @TableField("retail_price")
    private BigDecimal retailPrice;

    /**
     * 会员价格
     */
    @TableField("member_price")
    private BigDecimal memberPrice;

    /**
     * 库存总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 批准文号
     */
    @TableField("approval_number")
    private String approvalNumber;

    /**
     * 国药准字
     */
    @TableField("drug_approval_number")
    private String drugApprovalNumber;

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
     * 批号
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
     * 是否处方药
     */
    @TableField("is_prescription")
    private Boolean isPrescription;

    /**
     * 是否医保药品
     */
    @TableField("is_insurance")
    private Boolean isInsurance;

    /**
     * 是否特殊药品
     */
    @TableField("is_special")
    private Boolean isSpecial;

    /**
     * 储存条件
     */
    @TableField("storage_condition")
    private String storageCondition;

    /**
     * 是否冷链药品
     */
    @TableField("is_cold_chain")
    private Boolean isColdChain;

    /**
     * 储存温度要求
     */
    @TableField("temperature_requirement")
    private String temperatureRequirement;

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
     * GSP 验收状态
     */
    @TableField("gsp_check_status")
    private String gspCheckStatus;

    /**
     * 验收人
     */
    @TableField("checker")
    private String checker;

    /**
     * 验收日期
     */
    @TableField("check_date")
    private LocalDateTime checkDate;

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
