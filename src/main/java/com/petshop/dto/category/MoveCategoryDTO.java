package com.petshop.dto.category;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import jakarta.validation.constraints.Min;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MoveCategoryDTO {
    
    @Min(value = 0, message = "父类目 ID 必须大于等于 0")
    private Integer parentId;
    
    @Min(value = 0, message = "排序值必须大于等于 0")
    private Integer sortOrder;
}
