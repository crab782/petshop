package com.petshop.dto.category;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateServiceCategoryDTO {
    
    @NotBlank(message = "类目名称不能为空")
    @Size(max = 100, message = "类目名称长度不能超过 100 字符")
    private String name;
    
    private Integer parentId = 0;
    
    @Size(max = 500, message = "描述长度不能超过 500 字符")
    private String description;
    
    @Size(max = 255, message = "图标 URL 长度不能超过 255 字符")
    private String icon;
    
    @Min(value = 0, message = "排序值必须大于等于 0")
    private Integer sortOrder = 0;
    
    private Integer isLeaf = 0;
}
