package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存预警实体
 * 用于记录库存预警信息和处理状态
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_warning")
public class InventoryWarning implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 预警 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 预警单号
     */
    @TableField("warning_number")
    private String warningNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 库存 ID
     */
    @TableField("inventory_id")
    private Integer inventoryId;

    /**
     * 库存类型：product-商品/medicine-药品/consumable-耗材
     */
    @TableField("inventory_type")
    private String inventoryType;

    /**
     * 关联业务 ID
     */
    @TableField("business_id")
    private Integer businessId;

    /**
     * 名称
     */
    @TableField("name")
    private String name;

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
     * 预警类型：low_stock-库存不足/high_stock-库存过高/near_expiry-近效期/expired-已过期
     */
    @TableField("warning_type")
    private String warningType;

    /**
     * 预警级别：low-一般/medium-中等/high-严重/critical-紧急
     */
    @TableField("warning_level")
    private String warningLevel;

    /**
     * 预警阈值
     */
    @TableField("warning_threshold")
    private Integer warningThreshold;

    /**
     * 状态
     */
    @TableField("status")
    private String status;

    /**
     * 处理时间
     */
    @TableField("processed_time")
    private LocalDateTime processedTime;

    /**
     * 处理人 ID
     */
    @TableField("processor_id")
    private Integer processorId;

    /**
     * 物品 ID
     */
    @TableField("item_id")
    private Integer itemId;

    /**
     * 最小库存
     */
    @TableField("min_stock")
    private Integer minStock;

    /**
     * 最大库存
     */
    @TableField("max_stock")
    private Integer maxStock;

    /**
     * 预警值
     */
    @TableField("warning_value")
    private BigDecimal warningValue;

    /**
     * 预警内容
     */
    @TableField("warning_content")
    private String warningContent;

    /**
     * 处理状态：pending-待处理/processing-处理中/resolved-已解决/ignored-已忽略
     */
    @TableField("handle_status")
    private String handleStatus;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    private Integer handlerId;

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
     * 处理措施
     */
    @TableField("handle_measure")
    private String handleMeasure;

    /**
     * 处理结果
     */
    @TableField("handle_result")
    private String handleResult;

    /**
     * 是否已通知
     */
    @TableField("is_notified")
    private Boolean isNotified;

    /**
     * 通知方式：sms-短信/email-邮件/system-系统通知
     */
    @TableField("notify_method")
    private String notifyMethod;

    /**
     * 通知时间
     */
    @TableField("notify_time")
    private LocalDateTime notifyTime;

    /**
     * 是否自动处理
     */
    @TableField("is_auto_handle")
    private Boolean isAutoHandle;

    /**
     * 自动处理规则
     */
    @TableField("auto_handle_rule")
    private String autoHandleRule;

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
