package com.petshop.dto;

import lombok.Data;
import javax.validation.constraints.Size;

@Data
public class CategoryUpdateRequest {
    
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
    
    private Integer sortOrder;
    
    private Boolean enabled;
    
    @Size(max = 2000, message = "特殊规则最多2000字符")
    private String specialRules;
    
    @Size(max = 2000, message = "元数据最多2000字符")
    private String metadata;
}
