package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class TechnicianPerformanceDTO {
    private List<TechnicianStatsDTO> technicians;
    
    @Data
    public static class TechnicianStatsDTO {
        private Integer technicianId;
        private String technicianName;
        private Integer serviceCount;
        private BigDecimal revenueContribution;
        private Double averageRating;
        private Integer reviewCount;
        private BigDecimal commissionAmount;
        private Double completionRate;
        private Integer repeatCustomers;
    }
}
