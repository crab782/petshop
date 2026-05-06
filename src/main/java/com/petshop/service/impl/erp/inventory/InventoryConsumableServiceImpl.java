package com.petshop.service.impl.erp.inventory;

import com.petshop.entity.erp.inventory.InventoryConsumable;
import com.petshop.service.impl.erp.inventory.InventoryConsumableServiceImpl;


import com.petshop.service.erp.inventory.InventoryConsumableService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class InventoryConsumableServiceImpl implements InventoryConsumableService {

    @Override
    public ApiResponse<List<InventoryConsumable>> getConsumableInventoryList(Integer merchantId, String keyword) {
        return List.of();
    }

    @Override
    public ApiResponse<InventoryConsumable> getConsumableInventoryDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<InventoryConsumable> createConsumableInventory(InventoryConsumable inventoryConsumable) {
        return null;
    }

    @Override
    public ApiResponse<InventoryConsumable> updateConsumableInventory(InventoryConsumable inventoryConsumable) {
        return null;
    }

    @Override
    public ApiResponse<String> batchCreateConsumableInventory(Integer merchantId, List<InventoryConsumable> consumables) {
        return null;
    }
}
