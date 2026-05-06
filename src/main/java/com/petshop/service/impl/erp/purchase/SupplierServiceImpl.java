package com.petshop.service.impl.erp.purchase;

import com.petshop.service.impl.erp.purchase.SupplierServiceImpl;


import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.purchase.Supplier;
import com.petshop.service.erp.purchase.SupplierService;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class SupplierServiceImpl implements SupplierService {

    @Override
    public ApiResponse<Map<String, Object>> getSupplierPage(Integer merchantId, String keyword, String type, String status, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<Supplier> getSupplierDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<Supplier> createSupplier(Supplier supplier) {
        return null;
    }

    @Override
    public ApiResponse<Supplier> updateSupplier(Supplier supplier) {
        return null;
    }

    @Override
    public ApiResponse<String> deleteSupplier(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<String> auditSupplier(Integer id, Boolean approved, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<List<Supplier>> getPendingSuppliers(Integer merchantId) {
        return List.of();
    }

    @Override
    public ApiResponse<List<Supplier>> getPrioritySuppliers(Integer merchantId) {
        return List.of();
    }

    @Override
    public ApiResponse<List<Supplier>> searchSuppliers(Integer merchantId, String keyword) {
        return List.of();
    }
}
