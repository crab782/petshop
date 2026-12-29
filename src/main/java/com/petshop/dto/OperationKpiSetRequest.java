package com.petshop.dto;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class OperationKpiSetRequest {
    
    @NotEmpty(message = "KPI列表不能为空")
    private List<KpiItem> kpiList;
    
    @Data
    public static class KpiItem {
        private Integer userId;
        private String assessmentMonth;
        private List<KpiDetail> kpiDetails;
    }
    
    @Data
    public static class KpiDetail {
        private String kpiCode;
        private String targetValue;
        private Integer weight;
    }
}
