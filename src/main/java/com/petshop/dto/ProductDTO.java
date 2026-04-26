package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductDTO {
    private Integer id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private Integer merchantId;
    private String image;
    private String status;
    private String category;
    private String petType;
    private String petBreed;
    private String petGender;
    private LocalDate birthDate;
    private String vaccinationRecords;
    private String dewormingRecords;
    private String quarantineCertificate;
    private String chipNumber;
    private String parentInfo;
    private String deliveryMethod;
    private Boolean neutered;
    private String bloodlineGrade;
    private String appearanceDescription;
    private String actualPhotos;
    private String shortVideoUrl;
    private String detailedDescription;
    private BigDecimal weight;
    private String coatColor;
    private String coatPattern;
}