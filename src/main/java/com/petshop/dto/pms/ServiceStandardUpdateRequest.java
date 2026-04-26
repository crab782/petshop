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
public class ServiceStandardUpdateRequest {
    private String name;
    private String code;
    private String standardType;
    private StandardContentRequest content;
    private List<CheckItemRequest> checkItems;
    private String version;
    private Integer status;
    private Integer isMandatory;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StandardContentRequest {
        private String operationStandard;
        private String qualityStandard;
        private String safetyStandard;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CheckItemRequest {
        private String itemName;
        private String requirement;
        private String method;
    }
}
