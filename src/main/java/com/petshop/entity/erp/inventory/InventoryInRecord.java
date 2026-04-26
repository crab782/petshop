package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 入库记录实体
 * 用于记录商品、药品、耗材的入库操作
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_in_record")
public class InventoryInRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 入库 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 入库单号
     */
    @TableField("in_number")
    private String inNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 入库类型：purchase-采购入库/transfer-调拨入库/return-退货入库/other-其他入库
     */
    @TableField("in_type")
    private String inType;

    /**
     * 入库状态：pending-待验收/checking-验收中/completed-已完成/cancelled-已取消
     */
    @TableField("status")
    private String status;

    /**
     * 仓库 ID
     */
    @TableField("warehouse_id")
    private Integer warehouseId;

    /**
     * 仓库名称
     */
    @TableField("warehouse_name")
    private String warehouseName;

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
     * 业务 ID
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
     * 入库数量
     */
    @TableField("in_quantity")
    private Integer inQuantity;

    /**
     * 验收合格数量
     */
    @TableField("qualified_quantity")
    private Integer qualifiedQuantity;

    /**
     * 验收不合格数量
     */
    @TableField("unqualified_quantity")
    private Integer unqualifiedQuantity;

    /**
     * 成本单价
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 入库总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 批次号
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
     * 供应商 ID
     */
    @TableField("supplier_id")
    private Integer supplierId;

    /**
     * 供应商名称
     */
    @TableField("supplier_name")
    private String supplierName;

    /**
     * 采购订单 ID
     */
    @TableField("purchase_order_id")
    private Integer purchaseOrderId;

    /**
     * 来源单号
     */
    @TableField("source_number")
    private String sourceNumber;

    /**
     * 验收人 ID
     */
    @TableField("checker_id")
    private Integer checkerId;

    /**
     * 验收人姓名
     */
    @TableField("checker_name")
    private String checkerName;

    /**
     * 验收时间
     */
    @TableField("check_time")
    private LocalDateTime checkTime;

    /**
     * 验收结果：qualified-合格/unqualified-不合格/partial-部分合格
     */
    @TableField("check_result")
    private String checkResult;

    /**
     * 验收说明
     */
    @TableField("check_remark")
    private String checkRemark;

    /**
     * 入库人 ID
     */
    @TableField("in_storekeeper_id")
    private Integer inStorekeeperId;

    /**
     * 入库人姓名
     */
    @TableField("in_storekeeper_name")
    private String inStorekeeperName;

    /**
     * 入库时间
     */
    @TableField("in_time")
    private LocalDateTime inTime;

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
