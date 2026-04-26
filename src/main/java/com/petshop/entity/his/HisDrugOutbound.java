package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * HIS 药品出库实体类
 * 用于管理药品的出库记录
 */
@Data
@EqualsAndHashCode(callSuper = false)
@TableName("his_drug_outbound")
public class HisDrugOutbound {

    /**
     * 药品出库 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 商家 ID（医院/诊所 ID）
     */
    @TableField("merchant_id")
    private Long merchantId;

    /**
     * 出库单号
     */
    @TableField("outbound_number")
    private String outboundNumber;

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
     * 生产批号
     */
    @TableField("batch_number")
    private String batchNumber;

    /**
     * 有效期至
     */
    @TableField("expiry_date")
    private LocalDateTime expiryDate;

    /**
     * 出库数量
     */
    @TableField("outbound_quantity")
    private Integer outboundQuantity = 0;

    /**
     * 零售单价
     */
    @TableField("retail_price")
    private BigDecimal retailPrice;

    /**
     * 出库金额
     */
    @TableField("outbound_amount")
    private BigDecimal outboundAmount;

    /**
     * 出库类型（prescription-处方出库，usage-领用出库，return-退货出库，damage-报损出库，transfer-调拨出库，other-其他出库）
     */
    @TableField("outbound_type")
    private String outboundType;

    /**
     * 关联单据 ID（处方 ID、领用单 ID 等）
     */
    @TableField("related_order_id")
    private Long relatedOrderId;

    /**
     * 关联单据号
     */
    @TableField("related_order_number")
    private String relatedOrderNumber;

    /**
     * 领用人 ID
     */
    @TableField("receiver_id")
    private Long receiverId;

    /**
     * 领用人姓名
     */
    @TableField("receiver_name")
    private String receiverName;

    /**
     * 领用部门
     */
    @TableField("receiver_department")
    private String receiverDepartment;

    /**
     * 领用人电话
     */
    @TableField("receiver_phone")
    private String receiverPhone;

    /**
     * 出库仓库
     */
    @TableField("warehouse")
    private String warehouse;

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
    private LocalDateTime sendTime;

    /**
     * 复核人 ID
     */
    @TableField("reviewer_id")
    private Long reviewerId;

    /**
     * 复核人姓名
     */
    @TableField("reviewer_name")
    private String reviewerName;

    /**
     * 复核时间
     */
    @TableField("review_time")
    private LocalDateTime reviewTime;

    /**
     * 状态（pending-待发货，completed-已完成，cancelled-已取消）
     */
    @TableField("status")
    private String status = "pending";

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
     * 是否删除
     */
    @TableField("is_deleted")
    @TableLogic
    private Boolean isDeleted = false;
}
