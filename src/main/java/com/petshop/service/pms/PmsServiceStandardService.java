package com.petshop.service.pms;

import com.petshop.dto.pms.ServiceStandardUpdateRequest;
import com.petshop.entity.pms.PmsServiceStandard;

import java.util.List;

public interface PmsServiceStandardService {

    /**
     * 根据商家 ID 查询服务标准列表
     */
    List<PmsServiceStandard> findByMerchantId(Integer merchantId);

    /**
     * 根据服务项目 ID 查询服务标准
     */
    List<PmsServiceStandard> findByServiceItemId(Integer serviceItemId);

    /**
     * 根据 ID 查询服务标准
     */
    PmsServiceStandard findById(Integer id);

    /**
     * 根据 ID 查询服务标准，同时加载商家信息
     */
    PmsServiceStandard findByIdWithMerchant(Integer id);

    /**
     * 为服务项目创建服务标准
     */
    PmsServiceStandard create(Integer serviceItemId, ServiceStandardUpdateRequest request, Integer merchantId);

    /**
     * 更新服务标准
     */
    PmsServiceStandard update(Integer id, ServiceStandardUpdateRequest request, Integer merchantId);

    /**
     * 删除服务标准
     */
    void delete(Integer id, Integer merchantId);

    /**
     * 批量更新服务标准状态
     */
    int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId);
}
