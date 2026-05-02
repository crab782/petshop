package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("merchant_settings")
public class MerchantSettings implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("is_open")
    private Boolean isOpen = true;

    @TableField("appointment_notification")
    private Boolean appointmentNotification = true;

    @TableField("order_notification")
    private Boolean orderNotification = true;

    @TableField("review_notification")
    private Boolean reviewNotification = true;

    @TableField("notification_type")
    private String notificationType = "email";

    @TableField("discount_rate")
    private Integer discountRate = 100;

    @TableField("min_price")
    private BigDecimal minPrice = BigDecimal.ZERO;

    @TableField("max_price")
    private BigDecimal maxPrice;

    @TableField("price_range")
    private String priceRange;

    @TableField("appointment_advance_time")
    private Integer appointmentAdvanceTime = 2;

    @TableField("appointment_cancel_time")
    private Integer appointmentCancelTime = 24;

    @TableField("max_appointments_per_day")
    private Integer maxAppointmentsPerDay = 20;

    @TableField("auto_confirm")
    private Boolean autoConfirm = false;

    @TableField("refund_policy")
    private String refundPolicy;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
    
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public Boolean getIsOpen() { return isOpen; }
    public void setIsOpen(Boolean isOpen) { this.isOpen = isOpen; }
    public Boolean getAppointmentNotification() { return appointmentNotification; }
    public void setAppointmentNotification(Boolean appointmentNotification) { this.appointmentNotification = appointmentNotification; }
    public Boolean getOrderNotification() { return orderNotification; }
    public void setOrderNotification(Boolean orderNotification) { this.orderNotification = orderNotification; }
    public Boolean getReviewNotification() { return reviewNotification; }
    public void setReviewNotification(Boolean reviewNotification) { this.reviewNotification = reviewNotification; }
    public String getNotificationType() { return notificationType; }
    public void setNotificationType(String notificationType) { this.notificationType = notificationType; }
    public Integer getDiscountRate() { return discountRate; }
    public void setDiscountRate(Integer discountRate) { this.discountRate = discountRate; }
    public BigDecimal getMinPrice() { return minPrice; }
    public void setMinPrice(BigDecimal minPrice) { this.minPrice = minPrice; }
    public BigDecimal getMaxPrice() { return maxPrice; }
    public void setMaxPrice(BigDecimal maxPrice) { this.maxPrice = maxPrice; }
    public String getPriceRange() { return priceRange; }
    public void setPriceRange(String priceRange) { this.priceRange = priceRange; }
    public Integer getAppointmentAdvanceTime() { return appointmentAdvanceTime; }
    public void setAppointmentAdvanceTime(Integer appointmentAdvanceTime) { this.appointmentAdvanceTime = appointmentAdvanceTime; }
    public Integer getAppointmentCancelTime() { return appointmentCancelTime; }
    public void setAppointmentCancelTime(Integer appointmentCancelTime) { this.appointmentCancelTime = appointmentCancelTime; }
    public Integer getMaxAppointmentsPerDay() { return maxAppointmentsPerDay; }
    public void setMaxAppointmentsPerDay(Integer maxAppointmentsPerDay) { this.maxAppointmentsPerDay = maxAppointmentsPerDay; }
    public Boolean getAutoConfirm() { return autoConfirm; }
    public void setAutoConfirm(Boolean autoConfirm) { this.autoConfirm = autoConfirm; }
    public String getRefundPolicy() { return refundPolicy; }
    public void setRefundPolicy(String refundPolicy) { this.refundPolicy = refundPolicy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
