package com.petshop.service.impl.category;

import com.petshop.service.impl.category.ProductCategoryServiceImpl;


import com.petshop.dto.category.ProductCategoryAttributeRequest;
import com.petshop.dto.category.ProductCategoryCreateRequest;
import com.petshop.dto.category.ProductCategoryImportRequest;
import com.petshop.dto.category.ProductCategoryResponse;
import com.petshop.dto.category.ProductCategoryUpdateRequest;
import com.petshop.service.category.ProductCategoryService;


import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class ProductCategoryServiceImpl implements ProductCategoryService {

    @Override
    public ApiResponse<List<ProductCategoryResponse>> getCategoryTree() {
        return List.of();
    }

    @Override
    public ApiResponse<List<ProductCategoryResponse>> getChildCategories(Long parentId) {
        return List.of();
    }

    @Override
    public ApiResponse<ProductCategoryResponse> createCategory(ProductCategoryCreateRequest request) {
        return null;
    }

    @Override
    public ApiResponse<String> updateCategory(ProductCategoryUpdateRequest request) {
        return null;
    }

    @Override
    public ApiResponse<String> deleteCategory(Long id) {
        return null;
    }

    @Override
    public ApiResponse<String> updateCategorySort(Long id, Integer sortOrder) {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> getCategoryAttributes(Long id) {
        return Map.of();
    }

    @Override
    public ApiResponse<String> updateCategoryAttributes(ProductCategoryAttributeRequest request) {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> importCategories(ProductCategoryImportRequest request) {
        return Map.of();
    }

    @Override
    public ApiResponse<byte[]> exportCategories() {
        return null;
    }

    @Override
    public ApiResponse<Map<String, Object>> getCategoryPage(String keyword, Long parentId, String status, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<ProductCategoryResponse> getCategoryDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<String> batchDeleteCategories(List<Long> ids) {
        return null;
    }
}
