package com.petshop.service.erp.inventory;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryConsumable;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;

/**
 * 耗材库存 Service 接口
 */
public interface InventoryConsumableService extends IService<InventoryConsumable> {

    /**
     * 查询耗材库存列表
     *
     * @param merchantId 商家 ID
     * @param keyword    关键字
     * @return 耗材库存列表
     */
    ApiResponse<List<InventoryConsumable>> getConsumableInventoryList(Integer merchantId, String keyword);

    /**
     * 查询耗材库存详情
     *
     * @param id 耗材库存 ID
     * @return 耗材库存详情
     */
    ApiResponse<InventoryConsumable> getConsumableInventoryDetail(Integer id);

    /**
     * 创建耗材库存
     *
     * @param inventoryConsumable 耗材库存信息
     * @return 创建结果
     */
    ApiResponse<InventoryConsumable> createConsumableInventory(InventoryConsumable inventoryConsumable);

    /**
     * 更新耗材库存
     *
     * @param inventoryConsumable 耗材库存信息
     * @return 更新结果
     */
    ApiResponse<InventoryConsumable> updateConsumableInventory(InventoryConsumable inventoryConsumable);

    /**
     * 批量创建耗材库存
     *
     * @param merchantId 商家 ID
     * @param consumables 耗材库存列表
     * @return 操作结果
     */
    ApiResponse<String> batchCreateConsumableInventory(Integer merchantId, List<InventoryConsumable> consumables);
}
