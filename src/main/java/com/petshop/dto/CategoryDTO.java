package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class CategoryDTO {
    private Integer id;
    private Integer parentId;
    private Integer level;
    private String name;
    private String code;
    private String icon;
    private String description;
    private Integer sortOrder;
    private Boolean enabled;
    private String specialRules;
    private String metadata;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CategoryDTO> children;
    private Integer productCount;
}
