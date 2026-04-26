package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 库存调拨表
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("inventory_transfer")
public class InventoryTransfer implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 调拨 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 调拨单号
     */
    @TableField("transfer_no")
    private String transferNo;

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
     * 调出仓库 ID
     */
    @TableField("from_warehouse_id")
    private Long fromWarehouseId;

    /**
     * 调出仓库名称
     */
    @TableField("from_warehouse_name")
    private String fromWarehouseName;

    /**
     * 调出仓库位置
     */
    @TableField("from_warehouse_location")
    private String fromWarehouseLocation;

    /**
     * 调入仓库 ID
     */
    @TableField("to_warehouse_id")
    private Long toWarehouseId;

    /**
     * 调入仓库名称
     */
    @TableField("to_warehouse_name")
    private String toWarehouseName;

    /**
     * 调入仓库位置
     */
    @TableField("to_warehouse_location")
    private String toWarehouseLocation;

    /**
     * 调拨数量
     */
    @TableField("transfer_quantity")
    private Integer transferQuantity;

    /**
     * 调拨单价
     */
    @TableField("transfer_price")
    private java.math.BigDecimal transferPrice;

    /**
     * 调拨总金额
     */
    @TableField("total_amount")
    private java.math.BigDecimal totalAmount;

    /**
     * 调拨类型：1-正常调拨，2-紧急调拨，3-退货调拨
     */
    @TableField("transfer_type")
    private Integer transferType;

    /**
     * 调拨原因：1-库存平衡，2-销售需求，3-仓库调整，4-其他
     */
    @TableField("transfer_reason")
    private Integer transferReason;

    /**
     * 调拨说明
     */
    @TableField("transfer_description")
    private String transferDescription;

    /**
     * 调拨状态：0-待审核，1-审核通过，2-审核驳回，3-调拨中，4-已完成，5-已取消
     */
    @TableField("transfer_status")
    private Integer transferStatus;

    /**
     * 申请人 ID
     */
    @TableField("applicant_id")
    private Long applicantId;

    /**
     * 申请人姓名
     */
    @TableField("applicant_name")
    private String applicantName;

    /**
     * 申请时间
     */
    @TableField("apply_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime applyTime;

    /**
     * 审核人 ID
     */
    @TableField("auditor_id")
    private Long auditorId;

    /**
     * 审核人姓名
     */
    @TableField("auditor_name")
    private String auditorName;

    /**
     * 审核时间
     */
    @TableField("audit_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime auditTime;

    /**
     * 审核备注
     */
    @TableField("audit_remark")
    private String auditRemark;

    /**
     * 发货人 ID
     */
    @TableField("sender_id")
    private Long senderId;

    /**
     * 发货人姓名
     */
    @TableField("sender_name")
    private String senderName;

    /**
     * 发货时间
     */
    @TableField("send_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime sendTime;

    /**
     * 收货人 ID
     */
    @TableField("receiver_id")
    private Long receiverId;

    /**
     * 收货人姓名
     */
    @TableField("receiver_name")
    private String receiverName;

    /**
     * 收货时间
     */
    @TableField("receive_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime receiveTime;

    /**
     * 收货备注
     */
    @TableField("receive_remark")
    private String receiveRemark;

    /**
     * 物流单号
     */
    @TableField("logistics_no")
    private String logisticsNo;

    /**
     * 物流公司
     */
    @TableField("logistics_company")
    private String logisticsCompany;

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
