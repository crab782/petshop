package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存调拨实体
 * 用于记录仓库之间的库存调拨信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_transfer")
public class InventoryTransfer implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 调拨 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 调拨单号
     */
    @TableField("transfer_number")
    private String transferNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 调拨类型：internal-内部调拨/external-外部调拨
     */
    @TableField("transfer_type")
    private String transferType;

    /**
     * 调拨状态：pending-待审核/approved-已审核/transferring-调拨中/completed-已完成/cancelled-已取消
     */
    @TableField("status")
    private String status;

    /**
     * 调出仓库 ID
     */
    @TableField("from_warehouse_id")
    private Integer fromWarehouseId;

    /**
     * 调出仓库名称
     */
    @TableField("from_warehouse_name")
    private String fromWarehouseName;

    /**
     * 调出库区 ID
     */
    @TableField("from_zone_id")
    private Integer fromZoneId;

    /**
     * 调出货架 ID
     */
    @TableField("from_shelf_id")
    private Integer fromShelfId;

    /**
     * 调出库位 ID
     */
    @TableField("from_location_id")
    private Integer fromLocationId;

    /**
     * 调入仓库 ID
     */
    @TableField("to_warehouse_id")
    private Integer toWarehouseId;

    /**
     * 调入仓库名称
     */
    @TableField("to_warehouse_name")
    private String toWarehouseName;

    /**
     * 调入库区 ID
     */
    @TableField("to_zone_id")
    private Integer toZoneId;

    /**
     * 调入库位 ID
     */
    @TableField("to_location_id")
    private Integer toLocationId;

    /**
     * 库存 ID
     */
    @TableField("inventory_id")
    private Integer inventoryId;

    /**
     * 库存类型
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
     * 调拨数量
     */
    @TableField("transfer_quantity")
    private Integer transferQuantity;

    /**
     * 实发数量
     */
    @TableField("actual_send_quantity")
    private Integer actualSendQuantity;

    /**
     * 实收数量
     */
    @TableField("actual_receive_quantity")
    private Integer actualReceiveQuantity;

    /**
     * 差异数量
     */
    @TableField("difference_quantity")
    private Integer differenceQuantity;

    /**
     * 成本单价
     */
    @TableField("cost_price")
    private BigDecimal costPrice;

    /**
     * 调拨总金额
     */
    @TableField("total_amount")
    private BigDecimal totalAmount;

    /**
     * 差异金额
     */
    @TableField("difference_amount")
    private BigDecimal differenceAmount;

    /**
     * 差异原因
     */
    @TableField("difference_reason")
    private String differenceReason;

    /**
     * 调拨原因
     */
    @TableField("transfer_reason")
    private String transferReason;

    /**
     * 运输方式
     */
    @TableField("transport_method")
    private String transportMethod;

    /**
     * 物流公司
     */
    @TableField("logistics_company")
    private String logisticsCompany;

    /**
     * 物流单号
     */
    @TableField("logistics_number")
    private String logisticsNumber;

    /**
     * 预计发出时间
     */
    @TableField("expected_send_time")
    private LocalDateTime expectedSendTime;

    /**
     * 实际发出时间
     */
    @TableField("actual_send_time")
    private LocalDateTime actualSendTime;

    /**
     * 预计到达时间
     */
    @TableField("expected_receive_time")
    private LocalDateTime expectedReceiveTime;

    /**
     * 实际到达时间
     */
    @TableField("actual_receive_time")
    private LocalDateTime actualReceiveTime;

    /**
     * 发货人 ID
     */
    @TableField("sender_id")
    private Integer senderId;

    /**
     * 发货人姓名
     */
    @TableField("sender_name")
    private String senderName;

    /**
     * 收货人 ID
     */
    @TableField("receiver_id")
    private Integer receiverId;

    /**
     * 收货人姓名
     */
    @TableField("receiver_name")
    private String receiverName;

    /**
     * 申请人 ID
     */
    @TableField("applicant_id")
    private Integer applicantId;

    /**
     * 申请人姓名
     */
    @TableField("applicant_name")
    private String applicantName;

    /**
     * 申请时间
     */
    @TableField("apply_time")
    private LocalDateTime applyTime;

    /**
     * 审核人 ID
     */
    @TableField("approver_id")
    private Integer approverId;

    /**
     * 审核人姓名
     */
    @TableField("approver_name")
    private String approverName;

    /**
     * 审核时间
     */
    @TableField("approve_time")
    private LocalDateTime approveTime;

    /**
     * 审核意见
     */
    @TableField("approve_opinion")
    private String approveOpinion;

    /**
     * 审核备注
     */
    @TableField("approve_remark")
    private String approveRemark;

    /**
     * 拒绝原因
     */
    @TableField("reject_reason")
    private String rejectReason;

    /**
     * 拒绝人 ID
     */
    @TableField("rejecter_id")
    private Integer rejecterId;

    /**
     * 拒绝时间
     */
    @TableField("reject_time")
    private LocalDateTime rejectTime;

    /**
     * 完成时间
     */
    @TableField("completed_time")
    private LocalDateTime completedTime;

    /**
     * 执行人 ID
     */
    @TableField("executor_id")
    private Integer executorId;

    /**
     * 取消原因
     */
    @TableField("cancel_reason")
    private String cancelReason;

    /**
     * 取消时间
     */
    @TableField("cancelled_time")
    private LocalDateTime cancelledTime;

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
