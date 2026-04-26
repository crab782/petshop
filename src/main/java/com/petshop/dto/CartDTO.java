package com.petshop.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartDTO {
    private Integer id;
    private Integer productId;
    private String productName;
    private String productImage;
    private BigDecimal price;
    private Integer quantity;
    private Integer merchantId;
    private String merchantName;
    private String petType;
    private Integer petTypeId;
    private Integer categoryId;
    private String specialAttributes;
    private String deliveryMethod;
    private Boolean prescriptionRequired;
    private String customInfo;
    private Integer stock;
    private String status;
}