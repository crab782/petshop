package com.petshop.dto.category;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.util.List;

/**
 * 商品类目属性配置请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductCategoryAttributeRequest {
    
    /**
     * 分类 ID
     */
    private Long categoryId;
    
    /**
     * 属性列表（JSON 格式存储）
     */
    private List<CategoryAttribute> attributes;
    
    /**
     * 类目属性项
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CategoryAttribute {
        
        /**
         * 属性名称
         */
        private String name;
        
        /**
         * 属性类型：text-文本，select-下拉，checkbox-复选，radio-单选
         */
        private String type;
        
        /**
         * 是否必填：0-否，1-是
         */
        private Integer required;
        
        /**
         * 可选值列表（逗号分隔）
         */
        private String options;
        
        /**
         * 排序值
         */
        private Integer sortOrder;
    }
}
