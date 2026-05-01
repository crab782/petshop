package com.petshop.service.erp.shop;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.ShopClosure;
import com.baomidou.mybatisplus.extension.service.IService;

import java.util.List;
import java.util.Map;

/**
 * 店铺关闭管理 Service 接口
 */
public interface ShopClosureService extends IService<ShopClosure> {

    ApiResponse<Map<String, Object>> getShopClosurePage(Long shopId, Integer closureType, Integer status, Integer pageNum, Integer pageSize);

    ApiResponse<ShopClosure> getShopClosureDetail(Long id);

    ApiResponse<ShopClosure> createShopClosure(ShopClosure shopClosure);

    ApiResponse<ShopClosure> updateShopClosure(ShopClosure shopClosure);

    ApiResponse<String> deleteShopClosure(Long id);

    ApiResponse<String> applyClosure(Long shopId, String reason, Integer type, Integer days);

    ApiResponse<String> approveClosure(Long id, Boolean approved, String opinion);

    default ApiResponse<String> auditClosure(Long id, boolean approved, String opinion) {
        return approveClosure(id, approved, opinion);
    }

    ApiResponse<String> reopenShop(Long shopId, String reason);

    ApiResponse<List<ShopClosure>> getShopClosureHistory(Long shopId);

    ApiResponse<List<ShopClosure>> getClosingShops();

    ApiResponse<String> executeShopClosure(Long id, String remark);

    ApiResponse<List<ShopClosure>> getPendingShopClosures();

    ApiResponse<Map<String, Object>> getClosureStatistics();

    ApiResponse<String> forceCloseShop(Long shopId, String reason, Integer days);

    ApiResponse<String> cancelClosure(Long id);

    ApiResponse<byte[]> exportClosureRecords(String format, String status);
}
