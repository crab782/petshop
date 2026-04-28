package com.petshop.dto.pms;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 价格统计 DTO
 */
@Data
public class PriceStatisticsDTO {
    private Integer serviceId;
    private String serviceName;
    private BigDecimal avgPrice;
    private BigDecimal minPrice;
    private BigDecimal maxPrice;
    private BigDecimal medianPrice;
    private Integer sampleCount;
    private String priceRange;
}
