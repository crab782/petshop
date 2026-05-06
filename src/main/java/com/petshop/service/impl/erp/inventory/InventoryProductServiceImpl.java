package com.petshop.service.impl.erp.inventory;

import com.petshop.entity.erp.inventory.InventoryProduct;
import com.petshop.service.impl.erp.inventory.InventoryProductServiceImpl;


import com.petshop.service.erp.inventory.InventoryProductService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class InventoryProductServiceImpl implements InventoryProductService {

    @Override
    public ApiResponse<List<InventoryProduct>> getProductInventoryList(Integer merchantId, String keyword) {
        return List.of();
    }

    @Override
    public ApiResponse<InventoryProduct> getProductInventoryDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<InventoryProduct> createProductInventory(InventoryProduct inventoryProduct) {
        return null;
    }

    @Override
    public ApiResponse<InventoryProduct> updateProductInventory(InventoryProduct inventoryProduct) {
        return null;
    }

    @Override
    public ApiResponse<String> batchCreateProductInventory(Integer merchantId, List<InventoryProduct> products) {
        return null;
    }
}
