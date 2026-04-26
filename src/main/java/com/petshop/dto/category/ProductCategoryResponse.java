package com.petshop.dto.category;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;
import java.util.List;

/**
 * 商品类目响应 DTO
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
    private Long id;
    
    /**
     * 父分类 ID
     */
    private Long parentId;
    
    /**
     * 分类名称
     */
    private String name;
    
    /**
     * 分类图标 URL
     */
    private String icon;
    
    /**
     * 分类描述
     */
    private String description;
    
    /**
     * 分类层级：1-一级分类，2-二级分类，3-三级分类
     */
    private Integer level;
    
    /**
     * 排序值（数值越小越靠前）
     */
    private Integer sortOrder;
    
    /**
     * 状态：0-禁用，1-启用
     */
    private String status;
    
    /**
     * 是否叶子节点：0-否，1-是
     */
    private Integer isLeaf;
    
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
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    /**
     * 更新时间
     */
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
}
