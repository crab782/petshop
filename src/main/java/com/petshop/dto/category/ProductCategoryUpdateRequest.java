package com.petshop.dto.category;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

/**
 * 商品类目更新请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductCategoryUpdateRequest {
    
    /**
     * 分类 ID
     */
    @NotNull(message = "分类 ID 不能为空")
    private Long id;
    
    /**
     * 父分类 ID（0 表示一级分类）
     */
    private Long parentId;
    
    /**
     * 分类名称
     */
    @NotBlank(message = "分类名称不能为空")
    @Size(max = 100, message = "分类名称长度不能超过 100 字符")
    private String name;
    
    /**
     * 分类图标 URL
     */
    @Size(max = 500, message = "分类图标 URL 长度不能超过 500 字符")
    private String icon;
    
    /**
     * 分类描述
     */
    @Size(max = 500, message = "分类描述长度不能超过 500 字符")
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
}
