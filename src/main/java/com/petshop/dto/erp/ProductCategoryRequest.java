package com.petshop.dto.erp;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.experimental.Accessors;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * 商品分类管理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Accessors(chain = true)
public class ProductCategoryRequest {
    
    /**
     * 分类 ID
     */
    private Integer id;
    
    /**
     * 分类名称
     */
    @NotBlank(message = "分类名称不能为空")
    @Size(max = 100, message = "分类名称长度不能超过 100 字符")
    private String categoryName;
    
    /**
     * 父分类 ID（0 表示一级分类）
     */
    @NotNull(message = "父分类 ID 不能为空")
    private Integer parentId;
    
    /**
     * 分类图标 URL
     */
    @Size(max = 500, message = "分类图标 URL 长度不能超过 500 字符")
    private String categoryIcon;
    
    /**
     * 分类描述
     */
    @Size(max = 500, message = "分类描述长度不能超过 500 字符")
    private String categoryDescription;
    
    /**
     * 排序值（数值越小越靠前）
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
}
