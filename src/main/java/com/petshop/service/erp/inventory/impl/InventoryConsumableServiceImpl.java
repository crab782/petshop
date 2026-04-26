package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryConsumable;
import com.petshop.mapper.erp.inventory.InventoryConsumableMapper;
import com.petshop.service.erp.inventory.InventoryConsumableService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 耗材库存 Service 实现类
 */
@Service
public class InventoryConsumableServiceImpl extends ServiceImpl<InventoryConsumableMapper, InventoryConsumable> implements InventoryConsumableService {

    @Override
    public ApiResponse<List<InventoryConsumable>> getConsumableInventoryList(Integer merchantId, String keyword) {
        LambdaQueryWrapper<InventoryConsumable> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(InventoryConsumable::getMerchantId, merchantId);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(InventoryConsumable::getConsumableName, keyword);
        }
        wrapper.orderByDesc(InventoryConsumable::getUpdatedAt);
        
        List<InventoryConsumable> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<InventoryConsumable> getConsumableInventoryDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "耗材库存 ID 不能为空");
        }
        InventoryConsumable consumable = this.getById(id);
        if (consumable == null) {
            return ApiResponse.error(404, "耗材库存记录不存在");
        }
        return ApiResponse.success(consumable);
    }

    @Override
    public ApiResponse<InventoryConsumable> createConsumableInventory(InventoryConsumable inventoryConsumable) {
        if (inventoryConsumable == null) {
            return ApiResponse.error(400, "耗材库存信息不能为空");
        }
        this.save(inventoryConsumable);
        return ApiResponse.success(inventoryConsumable);
    }

    @Override
    public ApiResponse<InventoryConsumable> updateConsumableInventory(InventoryConsumable inventoryConsumable) {
        if (inventoryConsumable == null || inventoryConsumable.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }
        boolean updated = this.updateById(inventoryConsumable);
        if (updated) {
            return ApiResponse.success(inventoryConsumable);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    public ApiResponse<String> batchCreateConsumableInventory(Integer merchantId, List<InventoryConsumable> consumables) {
        if (consumables == null || consumables.isEmpty()) {
            return ApiResponse.error(400, "耗材列表不能为空");
        }
        
        for (InventoryConsumable consumable : consumables) {
            consumable.setMerchantId(merchantId);
            this.save(consumable);
        }
        
        return ApiResponse.success("批量创建成功，共创建 " + consumables.size() + " 条记录");
    }
}
