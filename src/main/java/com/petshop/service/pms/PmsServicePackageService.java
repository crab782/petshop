package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsServicePackage;

import java.util.List;

public interface PmsServicePackageService {

    /**
     * 根据商家 ID 查询服务套餐列表
     */
    List<PmsServicePackage> findByMerchantId(Integer merchantId);

    /**
     * 根据 ID 查询服务套餐
     */
    PmsServicePackage findById(Integer id);

    /**
     * 根据 ID 查询服务套餐，同时加载商家信息
     */
    PmsServicePackage findByIdWithMerchant(Integer id);

    /**
     * 创建服务套餐
     */
    PmsServicePackage create(ServicePackageCreateRequest request, Integer merchantId);

    /**
     * 更新服务套餐
     */
    PmsServicePackage update(Integer id, ServicePackageUpdateRequest request, Integer merchantId);

    /**
     * 删除服务套餐
     */
    void delete(Integer id, Integer merchantId);

    /**
     * 批量更新服务套餐状态
     */
    int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId);

    /**
     * 启用服务套餐
     */
    PmsServicePackage enableServicePackage(Integer id, Integer merchantId);

    /**
     * 禁用服务套餐
     */
    PmsServicePackage disableServicePackage(Integer id, Integer merchantId);
}
