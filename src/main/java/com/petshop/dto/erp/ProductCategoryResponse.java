package com.petshop.dto.erp;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 商品分类管理响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductCategoryResponse {
    
    /**
     * 分类 ID
     */
    private Integer id;
    
    /**
     * 分类名称
     */
    private String categoryName;
    
    /**
     * 父分类 ID
     */
    private Integer parentId;
    
    /**
     * 分类图标 URL
     */
    private String categoryIcon;
    
    /**
     * 分类描述
     */
    private String categoryDescription;
    
    /**
     * 排序值
     */
    private Integer sort;
    
    /**
     * 分类层级
     */
    private Integer level;
    
    /**
     * 状态：0-禁用，1-启用
     */
    private Integer status;
    
    /**
     * 商品数量
     */
    private Integer productCount;
    
    /**
     * 子分类列表
     */
    private List<ProductCategoryResponse> children;
    
    /**
     * 创建时间
     */
    private LocalDateTime createTime;
    
    /**
     * 更新时间
     */
    private LocalDateTime updateTime;
}
