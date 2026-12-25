package com.petshop.service.erp.inventory.impl;

import com.petshop.service.erp.inventory.InventoryProductService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryProduct;
import com.baomidou.mybatisplus.extension.service.IService;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class InventoryProductServiceImpl extends ServiceImpl<BaseMapper<InventoryProduct>, InventoryProduct> implements InventoryProductService {

    public InventoryProductServiceImpl() { super(); }

    @Override
    public ApiResponse<List<InventoryProduct>> getProductInventoryList(Integer merchantId, String keyword) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryProduct> getProductInventoryDetail(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryProduct> createProductInventory(InventoryProduct inventoryProduct) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryProduct> updateProductInventory(InventoryProduct inventoryProduct) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> batchCreateProductInventory(Integer merchantId, List<InventoryProduct> products) {
        return ApiResponse.success(null);
    }

}