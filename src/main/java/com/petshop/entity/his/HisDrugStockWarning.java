package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.time.LocalDateTime;

/**
 * HIS 药品库存预警实体类
 * 用于记录药品库存的预警信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_drug_stock_warning")
public class HisDrugStockWarning {

    /**
     * 库存预警 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 药品 ID
     */
    @TableField("drug_id")
    private Long drugId;

    /**
     * 药品名称
     */
    @TableField("drug_name")
    private String drugName;

    /**
     * 药品规格
     */
    @TableField("specification")
    private String specification;

    /**
     * 药品单位
     */
    @TableField("unit")
    private String unit;

    /**
     * 当前库存数量
     */
    @TableField("current_quantity")
    private Integer currentQuantity;

    /**
     * 最低库存预警值
     */
    @TableField("min_stock_warning")
    private Integer minStockWarning;

    /**
     * 最高库存值
     */
    @TableField("max_stock")
    private Integer maxStock;

    /**
     * 预警类型（low_stock-库存不足，over_stock-库存过剩，expiry_soon-即将过期，expired-已过期）
     */
    @TableField("warning_type")
    private String warningType;

    /**
     * 预警级别（low-低，medium-中，high-高，critical-严重）
     */
    @TableField("warning_level")
    private String warningLevel;

    /**
     * 预警内容
     */
    @TableField("warning_content")
    private String warningContent;

    /**
     * 建议措施
     */
    @TableField("suggestion")
    private String suggestion;

    /**
     * 处理状态（pending-待处理，processing-处理中，resolved-已解决，ignored-已忽略）
     */
    @TableField("handle_status")
    private String handleStatus = "pending";

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    private Long handlerId;

    /**
     * 处理人姓名
     */
    @TableField("handler_name")
    private String handlerName;

    /**
     * 处理时间
     */
    @TableField("handle_time")
    private LocalDateTime handleTime;

    /**
     * 处理说明
     */
    @TableField("handle_description")
    private String handleDescription;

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
     * 是否删除
     */
    @TableField("is_deleted")
    @TableLogic
    private Boolean isDeleted = false;
}
