package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 临期商品表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("expiring_product")
public class ExpiringProduct implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 临期商品 ID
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
     * 商品批次号
     */
    @TableField("batch_no")
    private String batchNo;

    /**
     * 当前库存
     */
    @TableField("current_stock")
    private Integer currentStock;

    /**
     * 销售单价
     */
    @TableField("sale_price")
    private BigDecimal salePrice;

    /**
     * 库存总价值
     */
    @TableField("total_value")
    private BigDecimal totalValue;

    /**
     * 生产日期
     */
    @TableField("production_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime productionDate;

    /**
     * 保质期（天）
     */
    @TableField("shelf_life")
    private Integer shelfLife;

    /**
     * 过期日期
     */
    @TableField("expiry_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime expiryDate;

    /**
     * 剩余保质期天数
     */
    @TableField("remaining_days")
    private Integer remainingDays;

    /**
     * 临期阈值（天）
     */
    @TableField("expiring_threshold")
    private Integer expiringThreshold;

    /**
     * 临期等级：1-关注商品（剩余 1/3 保质期），2-临期商品（剩余 1/4 保质期），3-紧急处理（剩余 1/5 保质期）
     */
    @TableField("expiring_level")
    private Integer expiringLevel;

    /**
     * 预警状态：0-正常，1-预警中，2-已处理，3-已过期
     */
    @TableField("warning_status")
    private Integer warningStatus;

    /**
     * 预警时间
     */
    @TableField("warning_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime warningTime;

    /**
     * 处理建议：1-降价促销，2-捆绑销售，3-退货，4-报损，5-捐赠
     */
    @TableField("handle_suggestion")
    private Integer handleSuggestion;

    /**
     * 处理措施
     */
    @TableField("handle_measure")
    private String handleMeasure;

    /**
     * 处理状态：0-未处理，1-处理中，2-已处理，3-已清除
     */
    @TableField("handle_status")
    private Integer handleStatus;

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
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime handleTime;

    /**
     * 处理备注
     */
    @TableField("handle_remark")
    private String handleRemark;

    /**
     * 过期处理：0-未处理，1-已下架，2-已报损，3-已退货，4-已销毁
     */
    @TableField("expiry_handle")
    private Integer expiryHandle;

    /**
     * 过期处理时间
     */
    @TableField("expiry_handle_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime expiryHandleTime;

    /**
     * 过期处理备注
     */
    @TableField("expiry_handle_remark")
    private String expiryHandleRemark;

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
