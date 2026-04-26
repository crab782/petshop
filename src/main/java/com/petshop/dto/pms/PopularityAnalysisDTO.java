package com.petshop.dto.pms;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class PopularityAnalysisDTO {
    private List<ServicePopularityDTO> services;
    
    @Data
    public static class ServicePopularityDTO {
        private Integer serviceId;
        private String serviceName;
        private Integer appointmentCount;
        private BigDecimal revenue;
        private Double repeatRate;
        private Double popularityScore;
        private Integer ranking;
    }
}
