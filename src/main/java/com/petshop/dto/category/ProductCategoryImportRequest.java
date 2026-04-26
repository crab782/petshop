package com.petshop.dto.category;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.util.List;

/**
 * 商品类目导入请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductCategoryImportRequest {
    
    /**
     * 是否覆盖现有数据
     */
    private Boolean overwrite;
    
    /**
     * 导入的数据列表
     */
    private List<CategoryData> categories;
    
    /**
     * 类目数据
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CategoryData {
        
        /**
         * 父分类名称
         */
        private String parentName;
        
        /**
         * 分类名称
         */
        private String name;
        
        /**
         * 分类图标
         */
        private String icon;
        
        /**
         * 分类描述
         */
        private String description;
        
        /**
         * 排序值
         */
        private Integer sortOrder;
        
        /**
         * 是否叶子节点
         */
        private Integer isLeaf;
    }
}
