package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServicePackageUpdateRequest {
    private String name;
    private String description;
    private String type;
    private BigDecimal originalPrice;
    private BigDecimal packagePrice;
    private BigDecimal discountRate;
    private Integer validityPeriod;
    private Integer purchaseLimit;
    private Integer status;
    private String icon;
    private String images;
    private List<PackageItemRequest> items;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PackageItemRequest {
        private Integer serviceItemId;
        private Integer quantity;
        private Integer sequence;
        private Integer isRequired;
        private BigDecimal discountRate;
    }
}
