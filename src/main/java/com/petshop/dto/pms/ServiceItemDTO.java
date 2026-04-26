package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceItemDTO {
    private Integer id;
    private Integer merchantId;
    private Integer categoryId;
    private String name;
    private String code;
    private String description;
    private String type;
    private Integer duration;
    private BigDecimal price;
    private BigDecimal costPrice;
    private String unit;
    private Integer status;
    private Integer serviceProcessId;
    private Integer standardId;
    private Integer sortOrder;
    private Integer isPopular;
    private String icon;
    private String images;
}
