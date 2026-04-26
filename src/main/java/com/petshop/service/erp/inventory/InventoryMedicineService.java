package com.petshop.service.erp.inventory;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryMedicine;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;

/**
 * 药品库存 Service 接口
 */
public interface InventoryMedicineService extends IService<InventoryMedicine> {

    /**
     * 查询药品库存列表
     *
     * @param merchantId 商家 ID
     * @param keyword    关键字
     * @return 药品库存列表
     */
    ApiResponse<List<InventoryMedicine>> getMedicineInventoryList(Integer merchantId, String keyword);

    /**
     * 查询药品库存详情
     *
     * @param id 药品库存 ID
     * @return 药品库存详情
     */
    ApiResponse<InventoryMedicine> getMedicineInventoryDetail(Integer id);

    /**
     * 创建药品库存
     *
     * @param inventoryMedicine 药品库存信息
     * @return 创建结果
     */
    ApiResponse<InventoryMedicine> createMedicineInventory(InventoryMedicine inventoryMedicine);

    /**
     * 更新药品库存
     *
     * @param inventoryMedicine 药品库存信息
     * @return 更新结果
     */
    ApiResponse<InventoryMedicine> updateMedicineInventory(InventoryMedicine inventoryMedicine);

    /**
     * 批量创建药品库存
     *
     * @param merchantId 商家 ID
     * @param medicines  药品库存列表
     * @return 操作结果
     */
    ApiResponse<String> batchCreateMedicineInventory(Integer merchantId, List<InventoryMedicine> medicines);
}
