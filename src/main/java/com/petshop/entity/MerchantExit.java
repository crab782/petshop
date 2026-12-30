package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 商户退出实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_exit")
public class MerchantExit implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    /**
     * 商户 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;

    /**
     * 退出类型：voluntary-主动退出，forced-强制退出
     */
    @TableField("exit_type")
    private String exitType;

    /**
     * 退出原因
     */
    @TableField("exit_reason")
    private String exitReason;

    /**
     * 退出说明
     */
    @TableField("exit_description")
    private String exitDescription;

    /**
     * 结算金额
     */
    @TableField("settlement_amount")
    private BigDecimal settlementAmount;

    /**
     * 待处理订单数
     */
    @TableField("pending_order_count")
    private Integer pendingOrderCount;

    /**
     * 待退款金额
     */
    @TableField("pending_refund_amount")
    private BigDecimal pendingRefundAmount;

    /**
     * 违规记录（JSON 格式）
     */
    @TableField("violation_records")
    private String violationRecords;

    /**
     * 黑名单天数
     */
    @TableField("blacklist_days")
    private Integer blacklistDays;

    /**
     * 申请时间
     */
    @TableField("apply_time")
    private LocalDateTime applyTime;

    /**
     * 审核状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    @TableField("review_status")
    private String reviewStatus = "pending";

    /**
     * 审核意见
     */
    @TableField("review_comment")
    private String reviewComment;

    /**
     * 退出状态：active-正常，frozen-冻结，settling-结算中，cancelled-已注销
     */
    @TableField("status")
    private String status = "active";

    /**
     * 资质是否已注销
     */
    @TableField("qualifications_cancelled")
    private Boolean qualificationsCancelled = false;

    /**
     * 账户是否已关闭
     */
    @TableField("account_closed")
    private Boolean accountClosed = false;

    /**
     * 冻结原因
     */
    @TableField("freeze_reason")
    private String freezeReason;

    /**
     * 审核人 ID
     */
    @TableField("reviewed_by")
    private Integer reviewedBy;

    /**
     * 审核时间
     */
    @TableField("reviewed_at")
    private LocalDateTime reviewedAt;

    /**
     * 结算完成时间
     */
    @TableField("settlement_completed_at")
    private LocalDateTime settlementCompletedAt;

    /**
     * 关闭时间
     */
    @TableField("closed_at")
    private LocalDateTime closedAt;

    /**
     * 关闭原因
     */
    @TableField("closure_reason")
    private String closureReason;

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

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public String getExitType() { return exitType; }
    public void setExitType(String exitType) { this.exitType = exitType; }
    public String getExitReason() { return exitReason; }
    public void setExitReason(String exitReason) { this.exitReason = exitReason; }
    public String getExitDescription() { return exitDescription; }
    public void setExitDescription(String exitDescription) { this.exitDescription = exitDescription; }
    public BigDecimal getSettlementAmount() { return settlementAmount; }
    public void setSettlementAmount(BigDecimal settlementAmount) { this.settlementAmount = settlementAmount; }
    public Integer getPendingOrderCount() { return pendingOrderCount; }
    public void setPendingOrderCount(Integer pendingOrderCount) { this.pendingOrderCount = pendingOrderCount; }
    public BigDecimal getPendingRefundAmount() { return pendingRefundAmount; }
    public void setPendingRefundAmount(BigDecimal pendingRefundAmount) { this.pendingRefundAmount = pendingRefundAmount; }
    public String getViolationRecords() { return violationRecords; }
    public void setViolationRecords(String violationRecords) { this.violationRecords = violationRecords; }
    public Integer getBlacklistDays() { return blacklistDays; }
    public void setBlacklistDays(Integer blacklistDays) { this.blacklistDays = blacklistDays; }
    public LocalDateTime getApplyTime() { return applyTime; }
    public void setApplyTime(LocalDateTime applyTime) { this.applyTime = applyTime; }
    public String getReviewStatus() { return reviewStatus; }
    public void setReviewStatus(String reviewStatus) { this.reviewStatus = reviewStatus; }
    public String getReviewComment() { return reviewComment; }
    public void setReviewComment(String reviewComment) { this.reviewComment = reviewComment; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Boolean getQualificationsCancelled() { return qualificationsCancelled; }
    public void setQualificationsCancelled(Boolean qualificationsCancelled) { this.qualificationsCancelled = qualificationsCancelled; }
    public Boolean getAccountClosed() { return accountClosed; }
    public void setAccountClosed(Boolean accountClosed) { this.accountClosed = accountClosed; }
    public String getFreezeReason() { return freezeReason; }
    public void setFreezeReason(String freezeReason) { this.freezeReason = freezeReason; }
    public Integer getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(Integer reviewedBy) { this.reviewedBy = reviewedBy; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public LocalDateTime getSettlementCompletedAt() { return settlementCompletedAt; }
    public void setSettlementCompletedAt(LocalDateTime settlementCompletedAt) { this.settlementCompletedAt = settlementCompletedAt; }
    public LocalDateTime getClosedAt() { return closedAt; }
    public void setClosedAt(LocalDateTime closedAt) { this.closedAt = closedAt; }
    public String getClosureReason() { return closureReason; }
    public void setClosureReason(String closureReason) { this.closureReason = closureReason; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
