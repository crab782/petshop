package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.InventoryProduct;
import com.petshop.mapper.erp.inventory.InventoryProductMapper;
import com.petshop.service.erp.inventory.InventoryProductService;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * 商品库存 Service 实现类
 */
@Service
public class InventoryProductServiceImpl extends ServiceImpl<InventoryProductMapper, InventoryProduct> implements InventoryProductService {

    @Override
    public ApiResponse<List<InventoryProduct>> getProductInventoryList(Integer merchantId, String keyword) {
        LambdaQueryWrapper<InventoryProduct> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(InventoryProduct::getMerchantId, merchantId);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(InventoryProduct::getProductName, keyword);
        }
        wrapper.orderByDesc(InventoryProduct::getUpdatedAt);
        
        List<InventoryProduct> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<InventoryProduct> getProductInventoryDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "商品库存 ID 不能为空");
        }
        InventoryProduct product = this.getById(id);
        if (product == null) {
            return ApiResponse.error(404, "商品库存记录不存在");
        }
        return ApiResponse.success(product);
    }

    @Override
    public ApiResponse<InventoryProduct> createProductInventory(InventoryProduct inventoryProduct) {
        if (inventoryProduct == null) {
            return ApiResponse.error(400, "商品库存信息不能为空");
        }
        this.save(inventoryProduct);
        return ApiResponse.success(inventoryProduct);
    }

    @Override
    public ApiResponse<InventoryProduct> updateProductInventory(InventoryProduct inventoryProduct) {
        if (inventoryProduct == null || inventoryProduct.getId() == null) {
            return ApiResponse.error(400, "参数错误");
        }
        boolean updated = this.updateById(inventoryProduct);
        if (updated) {
            return ApiResponse.success(inventoryProduct);
        }
        return ApiResponse.error(500, "更新失败");
    }

    @Override
    public ApiResponse<String> batchCreateProductInventory(Integer merchantId, List<InventoryProduct> products) {
        if (products == null || products.isEmpty()) {
            return ApiResponse.error(400, "商品列表不能为空");
        }
        
        for (InventoryProduct product : products) {
            product.setMerchantId(merchantId);
            this.save(product);
        }
        
        return ApiResponse.success("批量创建成功，共创建 " + products.size() + " 条记录");
    }
}
