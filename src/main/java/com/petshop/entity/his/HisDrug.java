package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 药品实体类
 * 用于管理药品的基本信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_drug")
public class HisDrug {

    /**
     * 药品 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 药品分类 ID
     */
    @TableField("category_id")
    private Long categoryId;

    /**
     * 药品分类名称
     */
    @TableField("category_name")
    private String categoryName;

    /**
     * 药品名称
     */
    @TableField("drug_name")
    private String drugName;

    /**
     * 药品通用名
     */
    @TableField("generic_name")
    private String genericName;

    /**
     * 药品编码
     */
    @TableField("drug_code")
    private String drugCode;

    /**
     * 药品条形码
     */
    @TableField("barcode")
    private String barcode;

    /**
     * 拼音助记码
     */
    @TableField("pinyin_code")
    private String pinyinCode;

    /**
     * 规格
     */
    @TableField("specification")
    private String specification;

    /**
     * 剂型（tablet-片剂，capsule-胶囊，injection-注射剂，liquid-液体制剂，other-其他）
     */
    @TableField("dosage_form")
    private String dosageForm;

    /**
     * 单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 生产厂家
     */
    @TableField("manufacturer")
    private String manufacturer;

    /**
     * 生产批号
     */
    @TableField("batch_number")
    private String batchNumber;

    /**
     * 批准文号
     */
    @TableField("approval_number")
    private String approvalNumber;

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
     * 会员单价
     */
    @TableField("member_price")
    private BigDecimal memberPrice;

    /**
     * 库存数量
     */
    @TableField("stock_quantity")
    private Integer stockQuantity = 0;

    /**
     * 可用库存
     */
    @TableField("available_quantity")
    private Integer availableQuantity = 0;

    /**
     * 锁定库存
     */
    @TableField("locked_quantity")
    private Integer lockedQuantity = 0;

    /**
     * 最低库存预警值
     */
    @TableField("min_stock_warning")
    private Integer minStockWarning = 10;

    /**
     * 最高库存值
     */
    @TableField("max_stock")
    private Integer maxStock = 1000;

    /**
     * 有效期（月）
     */
    @TableField("shelf_life")
    private Integer shelfLife;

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
     * 贮存条件
     */
    @TableField("storage_condition")
    private String storageCondition;

    /**
     * 适应症
     */
    @TableField("indications")
    private String indications;

    /**
     * 用法用量
     */
    @TableField("usage_dosage")
    private String usageDosage;

    /**
     * 不良反应
     */
    @TableField("adverse_reactions")
    private String adverseReactions;

    /**
     * 禁忌症
     */
    @TableField("contraindications")
    private String contraindications;

    /**
     * 注意事项
     */
    @TableField("precautions")
    private String precautions;

    /**
     * 药品图片
     */
    @TableField("image_url")
    private String imageUrl;

    /**
     * 药品说明书
     */
    @TableField("instruction_manual")
    private String instructionManual;

    /**
     * 是否处方药（true-处方药，false-非处方药）
     */
    @TableField("is_prescription")
    private Boolean isPrescription = true;

    /**
     * 是否医保药品
     */
    @TableField("is_insurance")
    private Boolean isInsurance = false;

    /**
     * 是否基药
     */
    @TableField("is_essential")
    private Boolean isEssential = false;

    /**
     * 是否特殊药品（麻醉、精神、毒性等）
     */
    @TableField("is_special")
    private Boolean isSpecial = false;

    /**
     * 特殊药品类型（narco-麻醉药品，psychotropic-精神药品，toxic-毒性药品，radioactive-放射性药品）
     */
    @TableField("special_type")
    private String specialType;

    /**
     * 状态（enabled-启用，disabled-禁用）
     */
    @TableField("status")
    private String status = "enabled";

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
