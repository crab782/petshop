package com.petshop.service.impl.erp.inventory;

import com.petshop.entity.erp.inventory.InventoryMedicine;
import com.petshop.service.impl.erp.inventory.InventoryMedicineServiceImpl;


import com.petshop.service.erp.inventory.InventoryMedicineService;


import com.petshop.dto.ApiResponse;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class InventoryMedicineServiceImpl implements InventoryMedicineService {

    @Override
    public ApiResponse<List<InventoryMedicine>> getMedicineInventoryList(Integer merchantId, String keyword) {
        return List.of();
    }

    @Override
    public ApiResponse<InventoryMedicine> getMedicineInventoryDetail(Integer id) {
        return null;
    }

    @Override
    public ApiResponse<InventoryMedicine> createMedicineInventory(InventoryMedicine inventoryMedicine) {
        return null;
    }

    @Override
    public ApiResponse<InventoryMedicine> updateMedicineInventory(InventoryMedicine inventoryMedicine) {
        return null;
    }

    @Override
    public ApiResponse<String> batchCreateMedicineInventory(Integer merchantId, List<InventoryMedicine> medicines) {
        return null;
    }
}
