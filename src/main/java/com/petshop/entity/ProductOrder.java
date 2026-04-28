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
@TableName("product_order")
public class ProductOrder implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("order_no")
    private String orderNo;

    @TableField("user_id")
    private Integer userId;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("total_price")
    private BigDecimal totalPrice;

    @TableField("freight")
    private BigDecimal freight = BigDecimal.ZERO;

    @TableField("status")
    private String status = "pending";

    @TableField("pay_method")
    private String payMethod;

    @TableField("remark")
    private String remark;

    @TableField("shipping_address")
    private String shippingAddress;

    @TableField("logistics_company")
    private String logisticsCompany;

    @TableField("logistics_number")
    private String logisticsNumber;

    @TableField("delivery_method")
    private String deliveryMethod;

    @TableField("is_live_pet_order")
    private Boolean isLivePetOrder;

    @TableField("transaction_id")
    private String transactionId;

    @TableField("paid_at")
    private LocalDateTime paidAt;

    @TableField("shipped_at")
    private LocalDateTime shippedAt;

    @TableField("completed_at")
    private LocalDateTime completedAt;

    @TableField("cancelled_at")
    private LocalDateTime cancelledAt;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("trade_mode")
    private String tradeMode;

    @TableField("special_attributes")
    private String specialAttributes;

    @TableField("verification_code")
    private String verificationCode;

    @TableField("verification_status")
    private String verificationStatus;

    @TableField("escrow_status")
    private String escrowStatus;

    @TableField("prescription_url")
    private String prescriptionUrl;

    @TableField("audit_status")
    private String auditStatus;

    @TableField("custom_info")
    private String customInfo;

    @TableField("auction_bid_amount")
    private BigDecimal auctionBidAmount;

    @TableField("crowdfunding_progress")
    private Integer crowdfundingProgress;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
    
    @TableField(exist = false)
    private Merchant merchant;
    
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getOrderNo() { return orderNo; }
    public void setOrderNo(String orderNo) { this.orderNo = orderNo; }
    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
    public BigDecimal getFreight() { return freight; }
    public void setFreight(BigDecimal freight) { this.freight = freight; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPayMethod() { return payMethod; }
    public void setPayMethod(String payMethod) { this.payMethod = payMethod; }
    public String getRemark() { return remark; }
    public void setRemark(String remark) { this.remark = remark; }
    public String getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
    public String getLogisticsCompany() { return logisticsCompany; }
    public void setLogisticsCompany(String logisticsCompany) { this.logisticsCompany = logisticsCompany; }
    public String getLogisticsNumber() { return logisticsNumber; }
    public void setLogisticsNumber(String logisticsNumber) { this.logisticsNumber = logisticsNumber; }
    public String getDeliveryMethod() { return deliveryMethod; }
    public void setDeliveryMethod(String deliveryMethod) { this.deliveryMethod = deliveryMethod; }
    public Boolean getIsLivePetOrder() { return isLivePetOrder; }
    public void setIsLivePetOrder(Boolean isLivePetOrder) { this.isLivePetOrder = isLivePetOrder; }
    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
    public LocalDateTime getPaidAt() { return paidAt; }
    public void setPaidAt(LocalDateTime paidAt) { this.paidAt = paidAt; }
    public LocalDateTime getShippedAt() { return shippedAt; }
    public void setShippedAt(LocalDateTime shippedAt) { this.shippedAt = shippedAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public LocalDateTime getCancelledAt() { return cancelledAt; }
    public void setCancelledAt(LocalDateTime cancelledAt) { this.cancelledAt = cancelledAt; }
    public Integer getCategoryId() { return categoryId; }
    public void setCategoryId(Integer categoryId) { this.categoryId = categoryId; }
    public String getTradeMode() { return tradeMode; }
    public void setTradeMode(String tradeMode) { this.tradeMode = tradeMode; }
    public String getSpecialAttributes() { return specialAttributes; }
    public void setSpecialAttributes(String specialAttributes) { this.specialAttributes = specialAttributes; }
    public String getVerificationCode() { return verificationCode; }
    public void setVerificationCode(String verificationCode) { this.verificationCode = verificationCode; }
    public String getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(String verificationStatus) { this.verificationStatus = verificationStatus; }
    public String getEscrowStatus() { return escrowStatus; }
    public void setEscrowStatus(String escrowStatus) { this.escrowStatus = escrowStatus; }
    public String getPrescriptionUrl() { return prescriptionUrl; }
    public void setPrescriptionUrl(String prescriptionUrl) { this.prescriptionUrl = prescriptionUrl; }
    public String getAuditStatus() { return auditStatus; }
    public void setAuditStatus(String auditStatus) { this.auditStatus = auditStatus; }
    public String getCustomInfo() { return customInfo; }
    public void setCustomInfo(String customInfo) { this.customInfo = customInfo; }
    public BigDecimal getAuctionBidAmount() { return auctionBidAmount; }
    public void setAuctionBidAmount(BigDecimal auctionBidAmount) { this.auctionBidAmount = auctionBidAmount; }
    public Integer getCrowdfundingProgress() { return crowdfundingProgress; }
    public void setCrowdfundingProgress(Integer crowdfundingProgress) { this.crowdfundingProgress = crowdfundingProgress; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public Merchant getMerchant() { return merchant; }
    public void setMerchant(Merchant merchant) { this.merchant = merchant; }
}
