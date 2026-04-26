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

    @TableField("product_type")
    private String productType;

    // Pet info fields
    @TableField("pet_breed")
    private String petBreed;

    @TableField("pet_gender")
    private String petGender;

    @TableField("pet_birth_date")
    private LocalDate petBirthDate;

    @TableField("pet_vaccine_record")
    private String petVaccineRecord;

    @TableField("pet_deworming_record")
    private String petDewormingRecord;

    @TableField("pet_parent_info")
    private String petParentInfo;

    @TableField("pet_appearance")
    private String petAppearance;

    @TableField("pet_photos")
    private String petPhotos;

    @TableField("pet_description")
    private String petDescription;

    @TableField("pet_quarantine_cert")
    private String petQuarantineCert;

    @TableField("pet_chip_number")
    private String petChipNumber;

    @TableField("pet_delivery_method")
    private String petDeliveryMethod;

    @TableField("pet_bloodline")
    private String petBloodline;

    @TableField("pet_video")
    private String petVideo;

    @TableField("pet_color")
    private String petColor;

    @TableField("pet_pattern")
    private String petPattern;

    @TableField("pet_is_neutered")
    private Boolean petIsNeutered;

    @TableField("pet_weight")
    private BigDecimal petWeight;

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
    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }
    public String getPetBreed() { return petBreed; }
    public void setPetBreed(String petBreed) { this.petBreed = petBreed; }
    public String getPetGender() { return petGender; }
    public void setPetGender(String petGender) { this.petGender = petGender; }
    public LocalDate getPetBirthDate() { return petBirthDate; }
    public void setPetBirthDate(LocalDate petBirthDate) { this.petBirthDate = petBirthDate; }
    public String getPetVaccineRecord() { return petVaccineRecord; }
    public void setPetVaccineRecord(String petVaccineRecord) { this.petVaccineRecord = petVaccineRecord; }
    public String getPetDewormingRecord() { return petDewormingRecord; }
    public void setPetDewormingRecord(String petDewormingRecord) { this.petDewormingRecord = petDewormingRecord; }
    public String getPetParentInfo() { return petParentInfo; }
    public void setPetParentInfo(String petParentInfo) { this.petParentInfo = petParentInfo; }
    public String getPetAppearance() { return petAppearance; }
    public void setPetAppearance(String petAppearance) { this.petAppearance = petAppearance; }
    public String getPetPhotos() { return petPhotos; }
    public void setPetPhotos(String petPhotos) { this.petPhotos = petPhotos; }
    public String getPetDescription() { return petDescription; }
    public void setPetDescription(String petDescription) { this.petDescription = petDescription; }
    public String getPetQuarantineCert() { return petQuarantineCert; }
    public void setPetQuarantineCert(String petQuarantineCert) { this.petQuarantineCert = petQuarantineCert; }
    public String getPetChipNumber() { return petChipNumber; }
    public void setPetChipNumber(String petChipNumber) { this.petChipNumber = petChipNumber; }
    public String getPetDeliveryMethod() { return petDeliveryMethod; }
    public void setPetDeliveryMethod(String petDeliveryMethod) { this.petDeliveryMethod = petDeliveryMethod; }
    public String getPetBloodline() { return petBloodline; }
    public void setPetBloodline(String petBloodline) { this.petBloodline = petBloodline; }
    public String getPetVideo() { return petVideo; }
    public void setPetVideo(String petVideo) { this.petVideo = petVideo; }
    public String getPetColor() { return petColor; }
    public void setPetColor(String petColor) { this.petColor = petColor; }
    public String getPetPattern() { return petPattern; }
    public void setPetPattern(String petPattern) { this.petPattern = petPattern; }
    public Boolean getPetIsNeutered() { return petIsNeutered; }
    public void setPetIsNeutered(Boolean petIsNeutered) { this.petIsNeutered = petIsNeutered; }
    public BigDecimal getPetWeight() { return petWeight; }
    public void setPetWeight(BigDecimal petWeight) { this.petWeight = petWeight; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public Merchant getMerchant() { return merchant; }
    public void setMerchant(Merchant merchant) { this.merchant = merchant; }
}
