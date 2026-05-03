package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

import java.util.List;

/**
 * 服务标准请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceStandardRequest {
    private Integer id;
    
    @NotNull(message = "服务项 ID 不能为空")
    private Integer serviceItemId;
    
    @NotBlank(message = "标准名称不能为空")
    @Size(max = 100, message = "标准名称长度不能超过 100 字符")
    private String name;
    
    @Size(max = 50, message = "标准编码长度不能超过 50 字符")
    private String code;
    
    @NotBlank(message = "标准类型不能为空")
    private String standardType;
    
    private String description;
    
    private Integer sort;
    
    private StandardContent content;
    
    private List<CheckItem> checkItems;
    
    @NotNull(message = "状态不能为空")
    private Integer status;
    
    private Integer isMandatory;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class StandardContent {
        @Size(max = 2000, message = "操作标准长度不能超过 2000 字符")
        private String operationStandard;
        
        @Size(max = 2000, message = "质量标准长度不能超过 2000 字符")
        private String qualityStandard;
        
        @Size(max = 2000, message = "安全标准长度不能超过 2000 字符")
        private String safetyStandard;
    }
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CheckItem {
        @NotBlank(message = "检查项名称不能为空")
        @Size(max = 100, message = "检查项名称长度不能超过 100 字符")
        private String itemName;
        
        @Size(max = 500, message = "要求长度不能超过 500 字符")
        private String requirement;
        
        @Size(max = 500, message = "方法长度不能超过 500 字符")
        private String method;
    }
}
