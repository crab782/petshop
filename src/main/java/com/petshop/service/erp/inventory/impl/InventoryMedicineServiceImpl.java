package com.petshop.service.erp.inventory.impl;

import com.petshop.service.erp.inventory.InventoryMedicineService;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryMedicine;
import com.baomidou.mybatisplus.extension.service.IService;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class InventoryMedicineServiceImpl extends ServiceImpl<BaseMapper<InventoryMedicine>, InventoryMedicine> implements InventoryMedicineService {

    public InventoryMedicineServiceImpl() { super(); }

    @Override
    public ApiResponse<List<InventoryMedicine>> getMedicineInventoryList(Integer merchantId, String keyword) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryMedicine> getMedicineInventoryDetail(Integer id) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryMedicine> createMedicineInventory(InventoryMedicine inventoryMedicine) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<InventoryMedicine> updateMedicineInventory(InventoryMedicine inventoryMedicine) {
        return ApiResponse.success(null);
    }

    @Override
    public ApiResponse<String> batchCreateMedicineInventory(Integer merchantId, List<InventoryMedicine> medicines) {
        return ApiResponse.success(null);
    }

}