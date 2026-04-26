package com.petshop.dto.category;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

/**
 * 商品类目排序调整请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductCategorySortRequest {
    
    /**
     * 分类 ID
     */
    private Long id;
    
    /**
     * 排序值（数值越小越靠前）
     */
    private Integer sortOrder;
}
