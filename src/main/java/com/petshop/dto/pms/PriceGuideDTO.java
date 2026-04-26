package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 定价指导 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PriceGuideDTO {
    private Integer id;
    private Integer categoryId;
    private String categoryName;
    private String regionCode;
    private String regionName;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private BigDecimal avgPrice;
    private BigDecimal guidePrice;
    private String priceUnit;
    private Integer marketLevel;
    private String description;
    private Integer status;
    private LocalDateTime effectiveDate;
    private LocalDateTime expiryDate;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
