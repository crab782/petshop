package com.petshop.dto;

import lombok.Data;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Data
public class CategoryCreateRequest {
    
    @NotBlank(message = "分类名称不能为空")
    @Size(max = 100, message = "分类名称最多100字符")
    private String name;
    
    @Size(max = 50, message = "分类代码最多50字符")
    private String code;
    
    private Integer parentId;
    
    private Integer level;
    
    @Size(max = 255, message = "图标URL最多255字符")
    private String icon;
    
    @Size(max = 500, message = "描述最多500字符")
    private String description;
    
    private Integer sortOrder = 0;
    
    private Boolean enabled = true;
    
    @Size(max = 2000, message = "特殊规则最多2000字符")
    private String specialRules;
    
    @Size(max = 2000, message = "元数据最多2000字符")
    private String metadata;
}
