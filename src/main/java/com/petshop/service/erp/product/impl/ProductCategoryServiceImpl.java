package com.petshop.service.erp.product.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductCategory;
import com.petshop.mapper.erp.product.ProductCategoryMapper;
import com.petshop.service.erp.product.ProductCategoryService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 商品分类管理 Service 实现类
 */
@Service
public class ProductCategoryServiceImpl extends ServiceImpl<ProductCategoryMapper, ProductCategory> implements ProductCategoryService {

    @Autowired
    private ProductCategoryMapper productCategoryMapper;

    @Override
    public ApiResponse<Map<String, Object>> getProductCategoryPage(String keyword, Long parentId, Integer status, Integer pageNum, Integer pageSize) {
        Page<ProductCategory> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(keyword)) {
            wrapper.like(ProductCategory::getCategoryName, keyword)
                    .or().like(ProductCategory::getCategoryDescription, keyword);
        }
        if (parentId != null) {
            wrapper.eq(ProductCategory::getParentId, parentId);
        } else {
            wrapper.isNull(ProductCategory::getParentId);
        }
        if (status != null) {
            wrapper.eq(ProductCategory::getStatus, status);
        }
        wrapper.orderByAsc(ProductCategory::getSortOrder);
        
        Page<ProductCategory> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<ProductCategory> getProductCategoryDetail(Long id) {
        ProductCategory productCategory = this.getById(id);
        if (productCategory == null) {
            return ApiResponse.error("商品分类不存在");
        }
        return ApiResponse.success(productCategory);
    }

    @Override
    public ApiResponse<ProductCategory> createProductCategory(ProductCategory productCategory) {
        productCategory.setCreatedAt(LocalDateTime.now());
        productCategory.setUpdatedAt(LocalDateTime.now());
        this.save(productCategory);
        return ApiResponse.success(productCategory);
    }

    @Override
    public ApiResponse<String> updateProductCategory(ProductCategory productCategory) {
        ProductCategory existing = this.getById(productCategory.getId());
        if (existing == null) {
            return ApiResponse.error("商品分类不存在");
        }
        
        productCategory.setUpdatedAt(LocalDateTime.now());
        this.updateById(productCategory);
        
        return ApiResponse.success("更新成功");
    }

    @Override
    public ApiResponse<String> deleteProductCategory(Long id) {
        ProductCategory productCategory = this.getById(id);
        if (productCategory == null) {
            return ApiResponse.error("商品分类不存在");
        }
        
        LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductCategory::getParentId, id);
        Long count = this.count(wrapper);
        if (count > 0) {
            return ApiResponse.error("该分类下存在子分类，无法删除");
        }
        
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<List<ProductCategory>> getEnabledCategories() {
        LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductCategory::getStatus, 1)
                .orderByAsc(ProductCategory::getSortOrder);
        List<ProductCategory> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<ProductCategory>> getCategoryTree() {
        List<ProductCategory> allCategories = this.list();
        List<ProductCategory> rootCategories = allCategories.stream()
                .filter(c -> c.getParentId() == null)
                .sorted((a, b) -> a.getSortOrder() - b.getSortOrder())
                .collect(Collectors.toList());
        
        for (ProductCategory root : rootCategories) {
            List<ProductCategory> children = allCategories.stream()
                    .filter(c -> root.getId().equals(c.getParentId()))
                    .sorted((a, b) -> a.getSortOrder() - b.getSortOrder())
                    .collect(Collectors.toList());
            root.setChildren(children);
        }
        
        return ApiResponse.success(rootCategories);
    }

    @Override
    public ApiResponse<List<ProductCategory>> getChildCategories(Long parentId) {
        LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductCategory::getParentId, parentId)
                .eq(ProductCategory::getStatus, 1)
                .orderByAsc(ProductCategory::getSortOrder);
        List<ProductCategory> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<String> updateCategorySort(Long id, Integer sort) {
        ProductCategory productCategory = this.getById(id);
        if (productCategory == null) {
            return ApiResponse.error("商品分类不存在");
        }
        
        productCategory.setSortOrder(sort);
        productCategory.setUpdatedAt(LocalDateTime.now());
        this.updateById(productCategory);
        
        return ApiResponse.success("排序更新成功");
    }

    @Override
    public ApiResponse<String> batchDeleteCategories(List<Long> ids) {
        for (Long id : ids) {
            LambdaQueryWrapper<ProductCategory> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(ProductCategory::getParentId, id);
            Long count = this.count(wrapper);
            if (count == 0) {
                this.removeById(id);
            }
        }
        return ApiResponse.success("批量删除成功");
    }
}
