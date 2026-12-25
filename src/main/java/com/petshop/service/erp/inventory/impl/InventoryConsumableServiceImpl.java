package com.petshop.service.erp.inventory.impl;

import com.petshop.service.erp.inventory.InventoryConsumableService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryConsumable;
import com.baomidou.mybatisplus.extension.service.IService;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class InventoryConsumableServiceImpl extends ServiceImpl<BaseMapper<InventoryConsumable>, InventoryConsumable> implements InventoryConsumableService {

    public InventoryConsumableServiceImpl() { super(); }

    @Override
    public ApiResponse<List<InventoryConsumable>> getConsumableInventoryList(Integer merchantId, String keyword) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryConsumable> getConsumableInventoryDetail(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryConsumable> createConsumableInventory(InventoryConsumable inventoryConsumable) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryConsumable> updateConsumableInventory(InventoryConsumable inventoryConsumable) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> batchCreateConsumableInventory(Integer merchantId, List<InventoryConsumable> consumables) {
        return ApiResponse.success(null);
    }

}