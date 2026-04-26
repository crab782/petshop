package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 商户信用记录实体
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_credit")
public class MerchantCredit implements Serializable {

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
     * 事件类型：positive-正面，negative-负面
     */
    @TableField("event_type")
    private String eventType;

    /**
     * 事件分数（影响信用分的分值）
     */
    @TableField("event_score")
    private Integer eventScore;

    /**
     * 事件标题
     */
    @TableField("event_title")
    private String eventTitle;

    /**
     * 事件描述
     */
    @TableField("event_description")
    private String eventDescription;

    /**
     * 证据 URL（多个 URL 用逗号分隔）
     */
    @TableField("evidence_urls")
    private String evidenceUrls;

    /**
     * 事件类型编码
     */
    @TableField("event_type_code")
    private String eventTypeCode;

    /**
     * 关联订单 ID
     */
    @TableField("related_order_id")
    private Integer relatedOrderId;

    /**
     * 关联评价 ID
     */
    @TableField("related_review_id")
    private Integer relatedReviewId;

    /**
     * 事件发生时间
     */
    @TableField("occur_time")
    private LocalDateTime occurTime;

    /**
     * 生效日期
     */
    @TableField("effective_date")
    private LocalDate effectiveDate;

    /**
     * 过期日期
     */
    @TableField("expire_date")
    private LocalDate expireDate;

    /**
     * 审核状态：pending-待审核，approved-已通过，rejected-已拒绝
     */
    @TableField("review_status")
    private String reviewStatus = "pending";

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
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public Integer getEventScore() { return eventScore; }
    public void setEventScore(Integer eventScore) { this.eventScore = eventScore; }
    public String getEventTitle() { return eventTitle; }
    public void setEventTitle(String eventTitle) { this.eventTitle = eventTitle; }
    public String getEventDescription() { return eventDescription; }
    public void setEventDescription(String eventDescription) { this.eventDescription = eventDescription; }
    public String getEvidenceUrls() { return evidenceUrls; }
    public void setEvidenceUrls(String evidenceUrls) { this.evidenceUrls = evidenceUrls; }
    public String getEventTypeCode() { return eventTypeCode; }
    public void setEventTypeCode(String eventTypeCode) { this.eventTypeCode = eventTypeCode; }
    public Integer getRelatedOrderId() { return relatedOrderId; }
    public void setRelatedOrderId(Integer relatedOrderId) { this.relatedOrderId = relatedOrderId; }
    public Integer getRelatedReviewId() { return relatedReviewId; }
    public void setRelatedReviewId(Integer relatedReviewId) { this.relatedReviewId = relatedReviewId; }
    public LocalDateTime getOccurTime() { return occurTime; }
    public void setOccurTime(LocalDateTime occurTime) { this.occurTime = occurTime; }
    public LocalDate getEffectiveDate() { return effectiveDate; }
    public void setEffectiveDate(LocalDate effectiveDate) { this.effectiveDate = effectiveDate; }
    public LocalDate getExpireDate() { return expireDate; }
    public void setExpireDate(LocalDate expireDate) { this.expireDate = expireDate; }
    public String getReviewStatus() { return reviewStatus; }
    public void setReviewStatus(String reviewStatus) { this.reviewStatus = reviewStatus; }
    public Integer getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(Integer reviewedBy) { this.reviewedBy = reviewedBy; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
