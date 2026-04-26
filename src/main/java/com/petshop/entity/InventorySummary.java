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
 * 库存汇总表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("inventory_summary")
public class InventorySummary implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 库存 ID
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
     * 仓库位置
     */
    @TableField("warehouse_location")
    private String warehouseLocation;

    /**
     * 初始库存
     */
    @TableField("initial_stock")
    private Integer initialStock;

    /**
     * 入库数量
     */
    @TableField("inbound_stock")
    private Integer inboundStock;

    /**
     * 出库数量
     */
    @TableField("outbound_stock")
    private Integer outboundStock;

    /**
     * 调拨入库数量
     */
    @TableField("transfer_in_stock")
    private Integer transferInStock;

    /**
     * 调拨出库数量
     */
    @TableField("transfer_out_stock")
    private Integer transferOutStock;

    /**
     * 退货入库数量
     */
    @TableField("return_in_stock")
    private Integer returnInStock;

    /**
     * 报损数量
     */
    @TableField("damage_stock")
    private Integer damageStock;

    /**
     * 当前库存
     */
    @TableField("current_stock")
    private Integer currentStock;

    /**
     * 可用库存
     */
    @TableField("available_stock")
    private Integer availableStock;

    /**
     * 锁定库存（已下单未发货）
     */
    @TableField("locked_stock")
    private Integer lockedStock;

    /**
     * 在途库存（已采购未入库）
     */
    @TableField("transit_stock")
    private Integer transitStock;

    /**
     * 预警库存
     */
    @TableField("warning_stock")
    private Integer warningStock;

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
     * 库存成本单价
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 库存总成本
     */
    @TableField("total_cost")
    private BigDecimal totalCost;

    /**
     * 库存状态：0-正常，1-预警，2-缺货，3-超储
     */
    @TableField("stock_status")
    private Integer stockStatus;

    /**
     * 统计日期
     */
    @TableField("statistics_date")
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDateTime statisticsDate;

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
