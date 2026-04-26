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
public class ServiceProcessCreateRequest {
    private String name;
    private String description;
    private List<ProcessStepRequest> steps;
    private Integer estimatedDuration;
    private Integer status;
    private String version;
    private Integer isDefault;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ProcessStepRequest {
        private Integer sequence;
        private String stepName;
        private String description;
        private Integer duration;
        private String notes;
    }
}
