package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("product")
public class Product implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    @TableField("merchant_id")
    private Integer merchantId;

    @TableField("name")
    private String name;

    @TableField("description")
    private String description;

    @TableField("price")
    private BigDecimal price;

    @TableField("stock")
    private Integer stock;

    @TableField("image")
    private String image;

    @TableField("status")
    private String status = "enabled";

    @TableField("low_stock_threshold")
    private Integer lowStockThreshold = 10;

    @TableField("category")
    private String category;

    @TableField("sku")
    private String sku;

    @TableField("category_id")
    private Integer categoryId;

    @TableField("sub_category_id")
    private Integer subCategoryId;

    @TableField("pet_type")
    private String petType;

    @TableField("pet_type_id")
    private Integer petTypeId;

    @TableField("pet_breed")
    private String petBreed;

    @TableField("pet_gender")
    private String petGender;

    @TableField("birth_date")
    private LocalDate birthDate;

    @TableField("vaccination_records")
    private String vaccinationRecords;

    @TableField("deworming_records")
    private String dewormingRecords;

    @TableField("quarantine_certificate")
    private String quarantineCertificate;

    @TableField("chip_number")
    private String chipNumber;

    @TableField("parent_info")
    private String parentInfo;

    @TableField("delivery_method")
    private String deliveryMethod;

    @TableField("delivery_methods")
    private String deliveryMethods;

    @TableField("neutered")
    private Boolean neutered;

    @TableField("bloodline_grade")
    private String bloodlineGrade;

    @TableField("appearance_description")
    private String appearanceDescription;

    @TableField("actual_photos")
    private String actualPhotos;

    @TableField("short_video_url")
    private String shortVideoUrl;

    @TableField("detailed_description")
    private String detailedDescription;

    @TableField("weight")
    private BigDecimal weight;

    @TableField("coat_color")
    private String coatColor;

    @TableField("coat_pattern")
    private String coatPattern;

    @TableField("trade_mode")
    private String tradeMode;

    @TableField("special_attributes")
    private String specialAttributes;

    @TableField("expiry_date")
    private LocalDate expiryDate;

    @TableField("is_near_expiry")
    private Boolean isNearExpiry = false;

    @TableField("prescription_required")
    private Boolean prescriptionRequired = false;

    @TableField("purchase_limit")
    private Integer purchaseLimit;

    @TableField("restricted_regions")
    private String restrictedRegions;

    @TableField("size_options")
    private String sizeOptions;

    @TableField("custom_fields")
    private String customFields;

    @TableField("second_hand_condition")
    private String secondHandCondition;

    @TableField("auction_config")
    private String auctionConfig;

    @TableField("crowdfunding_config")
    private String crowdfundingConfig;

    @TableField("refundable")
    private Boolean refundable = false;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
    
    @TableField(exist = false)
    private Merchant merchant;
    
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Integer getMerchantId() { return merchantId; }
    public void setMerchantId(Integer merchantId) { this.merchantId = merchantId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getLowStockThreshold() { return lowStockThreshold; }
    public void setLowStockThreshold(Integer lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public Integer getCategoryId() { return categoryId; }
    public void setCategoryId(Integer categoryId) { this.categoryId = categoryId; }
    public Integer getSubCategoryId() { return subCategoryId; }
    public void setSubCategoryId(Integer subCategoryId) { this.subCategoryId = subCategoryId; }
    public String getPetType() { return petType; }
    public void setPetType(String petType) { this.petType = petType; }
    public Integer getPetTypeId() { return petTypeId; }
    public void setPetTypeId(Integer petTypeId) { this.petTypeId = petTypeId; }
    public String getPetBreed() { return petBreed; }
    public void setPetBreed(String petBreed) { this.petBreed = petBreed; }
    public String getPetGender() { return petGender; }
    public void setPetGender(String petGender) { this.petGender = petGender; }
    public LocalDate getBirthDate() { return birthDate; }
    public void setBirthDate(LocalDate birthDate) { this.birthDate = birthDate; }
    public String getVaccinationRecords() { return vaccinationRecords; }
    public void setVaccinationRecords(String vaccinationRecords) { this.vaccinationRecords = vaccinationRecords; }
    public String getDewormingRecords() { return dewormingRecords; }
    public void setDewormingRecords(String dewormingRecords) { this.dewormingRecords = dewormingRecords; }
    public String getQuarantineCertificate() { return quarantineCertificate; }
    public void setQuarantineCertificate(String quarantineCertificate) { this.quarantineCertificate = quarantineCertificate; }
    public String getChipNumber() { return chipNumber; }
    public void setChipNumber(String chipNumber) { this.chipNumber = chipNumber; }
    public String getParentInfo() { return parentInfo; }
    public void setParentInfo(String parentInfo) { this.parentInfo = parentInfo; }
    public String getDeliveryMethod() { return deliveryMethod; }
    public void setDeliveryMethod(String deliveryMethod) { this.deliveryMethod = deliveryMethod; }
    public String getDeliveryMethods() { return deliveryMethods; }
    public void setDeliveryMethods(String deliveryMethods) { this.deliveryMethods = deliveryMethods; }
    public Boolean getNeutered() { return neutered; }
    public void setNeutered(Boolean neutered) { this.neutered = neutered; }
    public String getBloodlineGrade() { return bloodlineGrade; }
    public void setBloodlineGrade(String bloodlineGrade) { this.bloodlineGrade = bloodlineGrade; }
    public String getAppearanceDescription() { return appearanceDescription; }
    public void setAppearanceDescription(String appearanceDescription) { this.appearanceDescription = appearanceDescription; }
    public String getActualPhotos() { return actualPhotos; }
    public void setActualPhotos(String actualPhotos) { this.actualPhotos = actualPhotos; }
    public String getShortVideoUrl() { return shortVideoUrl; }
    public void setShortVideoUrl(String shortVideoUrl) { this.shortVideoUrl = shortVideoUrl; }
    public String getDetailedDescription() { return detailedDescription; }
    public void setDetailedDescription(String detailedDescription) { this.detailedDescription = detailedDescription; }
    public BigDecimal getWeight() { return weight; }
    public void setWeight(BigDecimal weight) { this.weight = weight; }
    public String getCoatColor() { return coatColor; }
    public void setCoatColor(String coatColor) { this.coatColor = coatColor; }
    public String getCoatPattern() { return coatPattern; }
    public void setCoatPattern(String coatPattern) { this.coatPattern = coatPattern; }
    public String getTradeMode() { return tradeMode; }
    public void setTradeMode(String tradeMode) { this.tradeMode = tradeMode; }
    public String getSpecialAttributes() { return specialAttributes; }
    public void setSpecialAttributes(String specialAttributes) { this.specialAttributes = specialAttributes; }
    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }
    public Boolean getIsNearExpiry() { return isNearExpiry; }
    public void setIsNearExpiry(Boolean isNearExpiry) { this.isNearExpiry = isNearExpiry; }
    public Boolean getPrescriptionRequired() { return prescriptionRequired; }
    public void setPrescriptionRequired(Boolean prescriptionRequired) { this.prescriptionRequired = prescriptionRequired; }
    public Integer getPurchaseLimit() { return purchaseLimit; }
    public void setPurchaseLimit(Integer purchaseLimit) { this.purchaseLimit = purchaseLimit; }
    public String getRestrictedRegions() { return restrictedRegions; }
    public void setRestrictedRegions(String restrictedRegions) { this.restrictedRegions = restrictedRegions; }
    public String getSizeOptions() { return sizeOptions; }
    public void setSizeOptions(String sizeOptions) { this.sizeOptions = sizeOptions; }
    public String getCustomFields() { return customFields; }
    public void setCustomFields(String customFields) { this.customFields = customFields; }
    public String getSecondHandCondition() { return secondHandCondition; }
    public void setSecondHandCondition(String secondHandCondition) { this.secondHandCondition = secondHandCondition; }
    public String getAuctionConfig() { return auctionConfig; }
    public void setAuctionConfig(String auctionConfig) { this.auctionConfig = auctionConfig; }
    public String getCrowdfundingConfig() { return crowdfundingConfig; }
    public void setCrowdfundingConfig(String crowdfundingConfig) { this.crowdfundingConfig = crowdfundingConfig; }
    public Boolean getRefundable() { return refundable; }
    public void setRefundable(Boolean refundable) { this.refundable = refundable; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public Merchant getMerchant() { return merchant; }
    public void setMerchant(Merchant merchant) { this.merchant = merchant; }
}
