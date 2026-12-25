package com.petshop.service.erp.product.impl;

import com.petshop.service.erp.product.ProductCategoryService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ProductCategory;
import com.baomidou.mybatisplus.extension.service.IService;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class ProductCategoryServiceImpl extends ServiceImpl<BaseMapper<ProductCategory>, ProductCategory> implements ProductCategoryService {

    public ProductCategoryServiceImpl() { super(); }

    @Override
    public ApiResponse<Map<String, Object>> getProductCategoryPage(String keyword, Long parentId, Integer status, Integer pageNum, Integer pageSize) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<ProductCategory> getProductCategoryDetail(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<ProductCategory> createProductCategory(ProductCategory productCategory) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> updateProductCategory(ProductCategory productCategory) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> deleteProductCategory(Long id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<ProductCategory>> getEnabledCategories() {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<ProductCategory>> getCategoryTree() {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<ProductCategory>> getChildCategories(Long parentId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> updateCategorySort(Long id, Integer sort) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> batchDeleteCategories(List<Long> ids) {
        return ApiResponse.success(null);
    }

}