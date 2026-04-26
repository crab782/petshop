package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceProcessDTO {
    private Integer id;
    private Integer merchantId;
    private Integer serviceItemId;
    private String name;
    private String description;
    private List<ProcessStep> steps;
    private Integer estimatedDuration;
    private Integer status;
    private String version;
    private Integer isDefault;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProcessStep {
        private Integer sequence;
        private String stepName;
        private String description;
        private Integer duration;
        private String notes;
    }
}
