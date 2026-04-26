package com.petshop.service.erp.inventory;

import com.petshop.dto.ApiResponse;

import java.util.List;
import java.util.Map;

/**
 * 库存锁定服务接口
 * 实现下单锁定、支付扣减等库存锁定机制
 */
public interface InventoryLockService {

    /**
     * 锁定库存（下单时）
     *
     * @param merchantId 商家 ID
     * @param productId  商品 ID
     * @param quantity   锁定数量
     * @param orderNo    订单号
     * @param lockType   锁定类型：ORDER-订单锁定/PAYMENT-支付锁定
     * @return 锁定结果
     */
    ApiResponse<Map<String, Object>> lockStock(Integer merchantId, Integer productId, 
                                                Integer quantity, String orderNo, 
                                                String lockType);

    /**
     * 扣减库存（支付后）
     *
     * @param merchantId 商家 ID
     * @param productId  商品 ID
     * @param quantity   扣减数量
     * @param orderNo    订单号
     * @param lockType   锁定类型
     * @return 扣减结果
     */
    ApiResponse<Map<String, Object>> deductStock(Integer merchantId, Integer productId, 
                                                  Integer quantity, String orderNo, 
                                                  String lockType);

    /**
     * 释放锁定库存（订单取消时）
     *
     * @param merchantId 商家 ID
     * @param productId  商品 ID
     * @param quantity   释放数量
     * @param orderNo    订单号
     * @param reason     释放原因
     * @return 释放结果
     */
    ApiResponse<Map<String, Object>> releaseLockedStock(Integer merchantId, Integer productId, 
                                                         Integer quantity, String orderNo, 
                                                         String reason);

    /**
     * 获取库存状态
     *
     * @param merchantId 商家 ID
     * @param productId  商品 ID
     * @return 库存状态
     */
    ApiResponse<Map<String, Object>> getStockStatus(Integer merchantId, Integer productId);

    /**
     * 批量锁定库存
     *
     * @param merchantId 商家 ID
     * @param items      商品列表 [{productId, quantity}]
     * @param orderNo    订单号
     * @param lockType   锁定类型
     * @return 操作结果
     */
    ApiResponse<String> batchLockStock(Integer merchantId, List<Map<String, Integer>> items, 
                                        String orderNo, String lockType);
}
