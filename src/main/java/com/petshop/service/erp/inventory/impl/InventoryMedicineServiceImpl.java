package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryMedicine;
import com.petshop.mapper.erp.inventory.InventoryMedicineMapper;
import com.petshop.service.erp.inventory.InventoryMedicineService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 药品库存 Service 实现类
 */
@Service
public class InventoryMedicineServiceImpl extends ServiceImpl<InventoryMedicineMapper, InventoryMedicine> implements InventoryMedicineService {

    @Override
    public ApiResponse<List<InventoryMedicine>> getMedicineInventoryList(Integer merchantId, String keyword) {
        LambdaQueryWrapper<InventoryMedicine> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(InventoryMedicine::getMerchantId, merchantId);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(InventoryMedicine::getMedicineName, keyword);
        }
        wrapper.orderByDesc(InventoryMedicine::getUpdatedAt);
        
        List<InventoryMedicine> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<InventoryMedicine> getMedicineInventoryDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "药品库存 ID 不能为空");
        }
        InventoryMedicine medicine = this.getById(id);
        if (medicine == null) {
            return ApiResponse.error(404, "药品库存记录不存在");
        }
        return ApiResponse.success(medicine);
    }

    @Override
    public ApiResponse<InventoryMedicine> createMedicineInventory(InventoryMedicine inventoryMedicine) {
        if (inventoryMedicine == null) {
            return ApiResponse.error(400, "药品库存信息不能为空");
        }
        this.save(inventoryMedicine);
        return ApiResponse.success(inventoryMedicine);
    }

    @Override
    public ApiResponse<InventoryMedicine> updateMedicineInventory(InventoryMedicine inventoryMedicine) {
        if (inventoryMedicine == null || inventoryMedicine.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }
        boolean updated = this.updateById(inventoryMedicine);
        if (updated) {
            return ApiResponse.success(inventoryMedicine);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    public ApiResponse<String> batchCreateMedicineInventory(Integer merchantId, List<InventoryMedicine> medicines) {
        if (medicines == null || medicines.isEmpty()) {
            return ApiResponse.error(400, "药品列表不能为空");
        }
        
        for (InventoryMedicine medicine : medicines) {
            medicine.setMerchantId(merchantId);
            this.save(medicine);
        }
        
        return ApiResponse.success("批量创建成功，共创建 " + medicines.size() + " 条记录");
    }
}
