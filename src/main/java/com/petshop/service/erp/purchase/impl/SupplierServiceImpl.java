package com.petshop.service.erp.purchase.impl;

import com.petshop.service.erp.purchase.SupplierService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.Supplier;
import com.baomidou.mybatisplus.extension.service.IService;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class SupplierServiceImpl extends ServiceImpl<BaseMapper<Supplier>, Supplier> implements SupplierService {

    public SupplierServiceImpl() { super(); }

    @Override
    public ApiResponse<Map<String, Object>> getSupplierPage(Integer merchantId, String keyword,
                                                      String type, String status,
                                                      Integer pageNum, Integer pageSize) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Supplier> getSupplierDetail(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Supplier> createSupplier(Supplier supplier) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<Supplier> updateSupplier(Supplier supplier) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> deleteSupplier(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> auditSupplier(Integer id, Boolean approved, String opinion) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<Supplier>> getPendingSuppliers(Integer merchantId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<Supplier>> getPrioritySuppliers(Integer merchantId) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<List<Supplier>> searchSuppliers(Integer merchantId, String keyword) {
        return ApiResponse.success(null);
    }

}