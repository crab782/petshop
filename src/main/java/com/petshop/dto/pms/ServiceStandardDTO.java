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
public class ServiceStandardDTO {
    private Integer id;
    private Integer merchantId;
    private Integer serviceItemId;
    private String name;
    private String code;
    private String standardType;
    private StandardContent content;
    private List<CheckItem> checkItems;
    private String version;
    private Integer status;
    private Integer isMandatory;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StandardContent {
        private String operationStandard;
        private String qualityStandard;
        private String safetyStandard;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CheckItem {
        private String itemName;
        private String requirement;
        private String method;
    }
}
