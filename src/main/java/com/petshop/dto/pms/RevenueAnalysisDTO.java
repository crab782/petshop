package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class RevenueAnalysisDTO {
    private BigDecimal totalRevenue;
    private BigDecimal serviceRevenue;
    private BigDecimal productRevenue;
    private BigDecimal averageOrderValue;
    private Integer totalOrders;
    private List<RevenueBreakdownDTO> serviceBreakdown;
    private List<RevenueBreakdownDTO> technicianBreakdown;
    private Map<String, BigDecimal> dailyRevenue;
    private Map<String, BigDecimal> weeklyRevenue;
    private Map<String, BigDecimal> monthlyRevenue;
    
    @Data
    public static class RevenueBreakdownDTO {
        private Integer id;
        private String name;
        private BigDecimal revenue;
        private Double percentage;
        private Integer orderCount;
    }
}
