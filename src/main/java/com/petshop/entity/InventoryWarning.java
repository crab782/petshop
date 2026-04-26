package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 库存预警表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("inventory_warning")
public class InventoryWarning implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 预警 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 商品 ID
     */
    @TableField("product_id")
    private Long productId;

    /**
     * 商品名称
     */
    @TableField("product_name")
    private String productName;

    /**
     * 商品规格
     */
    @TableField("product_spec")
    private String productSpec;

    /**
     * 仓库 ID
     */
    @TableField("warehouse_id")
    private Long warehouseId;

    /**
     * 仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

    /**
     * 预警类型：1-库存不足，2-库存过剩，3-库存过期，4-库存异常
     */
    @TableField("warning_type")
    private Integer warningType;

    /**
     * 预警级别：1-一般，2-重要，3-紧急
     */
    @TableField("warning_level")
    private Integer warningLevel;

    /**
     * 当前库存
     */
    @TableField("current_stock")
    private Integer currentStock;

    /**
     * 预警阈值
     */
    @TableField("warning_threshold")
    private Integer warningThreshold;

    /**
     * 最低库存
     */
    @TableField("min_stock")
    private Integer minStock;

    /**
     * 最高库存
     */
    @TableField("max_stock")
    private Integer maxStock;

    /**
     * 预警标题
     */
    @TableField("warning_title")
    private String warningTitle;

    /**
     * 预警内容
     */
    @TableField("warning_content")
    private String warningContent;

    /**
     * 预警状态：0-未处理，1-处理中，2-已处理，3-已忽略
     */
    @TableField("warning_status")
    private Integer warningStatus;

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
     * 处理措施
     */
    @TableField("handle_measure")
    private String handleMeasure;

    /**
     * 处理备注
     */
    @TableField("handle_remark")
    private String handleRemark;

    /**
     * 处理时间
     */
    @TableField("handle_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime handleTime;

    /**
     * 预警时间
     */
    @TableField("warning_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime warningTime;

    /**
     * 通知状态：0-未通知，1-已通知
     */
    @TableField("notify_status")
    private Integer notifyStatus;

    /**
     * 通知时间
     */
    @TableField("notify_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime notifyTime;

    /**
     * 备注
     */
    @TableField("remark")
    private String remark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
