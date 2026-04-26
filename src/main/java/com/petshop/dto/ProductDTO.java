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
    private String productType;

    // Pet information fields
    private String petBreed;
    private String petGender;
    private LocalDate petBirthDate;
    private String petVaccineRecord;
    private String petDewormingRecord;
    private String petQuarantineCert;
    private String petChipNumber;
    private String petParentInfo;
    private String petDeliveryMethod;
    private Boolean petIsNeutered;
    private String petBloodline;
    private String petAppearance;
    private String petPhotos;
    private String petVideo;
    private String petDescription;
    private BigDecimal petWeight;
    private String petColor;
    private String petPattern;
}
