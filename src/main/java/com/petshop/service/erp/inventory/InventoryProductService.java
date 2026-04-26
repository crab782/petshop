package com.petshop.service.erp.inventory;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryProduct;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;

/**
 * 商品库存 Service 接口
 */
public interface InventoryProductService extends IService<InventoryProduct> {

    /**
     * 查询商品库存列表
     *
     * @param merchantId 商家 ID
     * @param keyword    关键字
     * @return 商品库存列表
     */
    ApiResponse<List<InventoryProduct>> getProductInventoryList(Integer merchantId, String keyword);

    /**
     * 查询商品库存详情
     *
     * @param id 商品库存 ID
     * @return 商品库存详情
     */
    ApiResponse<InventoryProduct> getProductInventoryDetail(Integer id);

    /**
     * 创建商品库存
     *
     * @param inventoryProduct 商品库存信息
     * @return 创建结果
     */
    ApiResponse<InventoryProduct> createProductInventory(InventoryProduct inventoryProduct);

    /**
     * 更新商品库存
     *
     * @param inventoryProduct 商品库存信息
     * @return 更新结果
     */
    ApiResponse<InventoryProduct> updateProductInventory(InventoryProduct inventoryProduct);

    /**
     * 批量创建商品库存
     *
     * @param merchantId 商家 ID
     * @param products   商品库存列表
     * @return 操作结果
     */
    ApiResponse<String> batchCreateProductInventory(Integer merchantId, List<InventoryProduct> products);
}
