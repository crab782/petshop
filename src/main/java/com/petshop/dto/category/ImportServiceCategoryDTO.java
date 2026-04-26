package com.petshop.dto.category;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImportServiceCategoryDTO {
    private String name;
    private String description;
    private String icon;
    private Integer sortOrder;
    private Integer level;
    private String parentName;
}
