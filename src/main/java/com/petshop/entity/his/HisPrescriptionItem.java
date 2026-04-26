package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 处方明细实体类
 */
@Data
@TableName("his_prescription_item")
public class HisPrescriptionItem {

    /**
     * 处方明细 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 处方 ID
     */
    @TableField("prescription_id")
    private Long prescriptionId;

    /**
     * 项目类型（medicine-药品，service-诊疗服务，material-医用材料）
     */
    @TableField("item_type")
    private String itemType;

    /**
     * 项目 ID（药品 ID/服务 ID/材料 ID）
     */
    @TableField("item_id")
    private Long itemId;

    /**
     * 项目名称
     */
    @TableField("item_name")
    private String itemName;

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
     * 数量
     */
    @TableField("quantity")
    private Integer quantity;

    /**
     * 单价
     */
    @TableField("unit_price")
    private BigDecimal unitPrice;

    /**
     * 总金额
     */
    @TableField("total_price")
    private BigDecimal totalPrice;

    /**
     * 用法用量
     */
    @TableField("dosage_usage")
    private String dosageUsage;

    /**
     * 单次剂量
     */
    @TableField("single_dosage")
    private String singleDosage;

    /**
     * 使用频次
     */
    @TableField("frequency")
    private String frequency;

    /**
     * 备注
     */
    @TableField("remarks")
    private String remarks;

    /**
     * 排序
     */
    @TableField("sort_order")
    private Integer sortOrder;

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
