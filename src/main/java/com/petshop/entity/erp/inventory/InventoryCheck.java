package com.petshop.entity.erp.inventory;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 库存盘点实体
 * 用于记录库存盘点的详细信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("erp_inventory_check")
public class InventoryCheck implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 盘点 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 盘点单号
     */
    @TableField("check_number")
    private String checkNumber;

    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 仓库 ID
     */
    @TableField("warehouse_id")
    private Integer warehouseId;

    /**
     * 库区 ID
     */
    @TableField("zone_id")
    private Integer zoneId;

    /**
     * 盘点类型：regular-定期盘点/temporary-临时盘点/cycle-循环盘点
     */
    @TableField("check_type")
    private String checkType;

    /**
     * 盘点范围：all-全部库存/partial-部分库存/category-分类盘点
     */
    @TableField("check_scope")
    private String checkScope;

    /**
     * 盘点范围别名
     */
    @TableField("scope")
    private String scope;

    /**
     * 盘点状态：pending-待盘点/in_progress-盘点中/completed-已完成/confirmed-已确认
     */
    @TableField("status")
    private String status;

    /**
     * 盘点开始时间
     */
    @TableField("start_time")
    private LocalDateTime startTime;

    /**
     * 盘点时间
     */
    @TableField("check_time")
    private LocalDateTime checkTime;

    /**
     * 盘点结束时间
     */
    @TableField("end_time")
    private LocalDateTime endTime;

    /**
     * 完成时间
     */
    @TableField("completed_time")
    private LocalDateTime completedTime;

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
     * 盘点人 ID
     */
    @TableField("checker_id")
    private Integer checkerId;

    /**
     * 盘点人姓名
     */
    @TableField("checker_name")
    private String checkerName;

    /**
     * 监盘人 ID
     */
    @TableField("supervisor_id")
    private Integer supervisorId;

    /**
     * 监盘人姓名
     */
    @TableField("supervisor_name")
    private String supervisorName;

    /**
     * 盘点商品总数
     */
    @TableField("total_items")
    private Integer totalItems;

    /**
     * 已盘点商品数
     */
    @TableField("checked_items")
    private Integer checkedItems;

    /**
     * 账面数量
     */
    @TableField("book_count")
    private Integer bookCount;

    /**
     * 实际数量
     */
    @TableField("actual_count")
    private Integer actualCount;

    /**
     * 差异数量
     */
    @TableField("difference")
    private Integer difference;

    /**
     * 差异类型：overage-盘盈/shortage-盘亏/balanced-平衡
     */
    @TableField("difference_type")
    private String differenceType;

    /**
     * 盘盈商品数
     */
    @TableField("surplus_items")
    private Integer surplusItems;

    /**
     * 盘亏商品数
     */
    @TableField("loss_items")
    private Integer lossItems;

    /**
     * 盘盈金额
     */
    @TableField("surplus_amount")
    private BigDecimal surplusAmount;

    /**
     * 盘亏金额
     */
    @TableField("loss_amount")
    private BigDecimal lossAmount;

    /**
     * 差异金额（盘盈 - 盘亏）
     */
    @TableField("difference_amount")
    private BigDecimal differenceAmount;

    /**
     * 差异说明
     */
    @TableField("difference_reason")
    private String differenceReason;

    /**
     * 处理意见
     */
    @TableField("handling_opinion")
    private String handlingOpinion;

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
     * 审核状态：pending-待审核/approved-已审核/rejected-已拒绝
     */
    @TableField("approve_status")
    private String approveStatus;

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
