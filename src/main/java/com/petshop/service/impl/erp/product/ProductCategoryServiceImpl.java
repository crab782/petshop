package com.petshop.service.impl.erp.product;

import com.petshop.entity.ProductCategory;
import com.petshop.service.impl.category.ProductCategoryServiceImpl;


import com.petshop.service.category.ProductCategoryService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ProductCategoryServiceImpl implements ProductCategoryService {

    @Override
    public ApiResponse<Map<String, Object>> getProductCategoryPage(String keyword, Long parentId, Integer status, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ProductCategory> getProductCategoryDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<ProductCategory> createProductCategory(ProductCategory productCategory) {
        return null;
    }

    @Override
    public ApiResponse<String> updateProductCategory(ProductCategory productCategory) {
        return null;
    }

    @Override
    public ApiResponse<String> deleteProductCategory(Long id) {
        return null;
    }

    @Override
    public ApiResponse<List<ProductCategory>> getEnabledCategories() {
        return List.of();
    }

    @Override
    public ApiResponse<List<ProductCategory>> getCategoryTree() {
        return List.of();
    }

    @Override
    public ApiResponse<List<ProductCategory>> getChildCategories(Long parentId) {
        return List.of();
    }

    @Override
    public ApiResponse<String> updateCategorySort(Long id, Integer sort) {
        return null;
    }

    @Override
    public ApiResponse<String> batchDeleteCategories(List<Long> ids) {
        return null;
    }
}
