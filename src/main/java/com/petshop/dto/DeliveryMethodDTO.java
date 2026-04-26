package com.petshop.dto;

import java.time.LocalDateTime;

public class DeliveryMethodDTO {
    private Integer id;
    private String name;
    private String code;
    private String description;
    private String buyerOperation;
    private String sellerOperation;
    private String platformResponsibility;
    private Boolean enabled;
    private Integer sortOrder;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getBuyerOperation() { return buyerOperation; }
    public void setBuyerOperation(String buyerOperation) { this.buyerOperation = buyerOperation; }
    public String getSellerOperation() { return sellerOperation; }
    public void setSellerOperation(String sellerOperation) { this.sellerOperation = sellerOperation; }
    public String getPlatformResponsibility() { return platformResponsibility; }
    public void setPlatformResponsibility(String platformResponsibility) { this.platformResponsibility = platformResponsibility; }
    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
