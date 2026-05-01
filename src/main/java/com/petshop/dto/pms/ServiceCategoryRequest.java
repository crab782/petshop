package com.petshop.dto.pms;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotNull;

/**
 * 服务分类请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ServiceCategoryRequest {
    private Integer id;
    
    @NotBlank(message = "分类名称不能为空")
    @Size(max = 100, message = "分类名称长度不能超过 100 字符")
    private String categoryName;
    
    @NotBlank(message = "分类编码不能为空")
    @Size(max = 50, message = "分类编码长度不能超过 50 字符")
    private String categoryCode;
    
    private Integer parentId;
    
    @Size(max = 500, message = "描述长度不能超过 500 字符")
    private String description;
    
    @Size(max = 255, message = "图标 URL 长度不能超过 255 字符")
    private String icon;
    
    @NotNull(message = "排序不能为空")
    private Integer sortOrder;
    
    @NotNull(message = "状态不能为空")
    private Integer status;

    public String getName() {
        return categoryName;
    }
}
