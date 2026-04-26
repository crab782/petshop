package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsServiceItem;

import java.util.List;

public interface PmsServiceItemService {

    /**
     * 根据商家 ID 查询服务项目列表
     */
    List<PmsServiceItem> findByMerchantId(Integer merchantId);

    /**
     * 根据商家 ID 和状态查询服务项目列表
     */
    List<PmsServiceItem> findByMerchantIdAndStatus(Integer merchantId, Integer status);

    /**
     * 根据 ID 查询服务项目
     */
    PmsServiceItem findById(Integer id);

    /**
     * 根据 ID 查询服务项目，同时加载商家信息
     */
    PmsServiceItem findByIdWithMerchant(Integer id);

    /**
     * 创建服务项目
     */
    PmsServiceItem create(ServiceItemCreateRequest request, Integer merchantId);

    /**
     * 更新服务项目
     */
    PmsServiceItem update(Integer id, ServiceItemUpdateRequest request, Integer merchantId);

    /**
     * 删除服务项目
     */
    void delete(Integer id, Integer merchantId);

    /**
     * 批量删除服务项目
     */
    void batchDelete(List<Integer> ids, Integer merchantId);

    /**
     * 批量更新服务项目状态
     */
    int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId);

    /**
     * 启用服务项目
     */
    PmsServiceItem enableServiceItem(Integer id, Integer merchantId);

    /**
     * 禁用服务项目
     */
    PmsServiceItem disableServiceItem(Integer id, Integer merchantId);
}
