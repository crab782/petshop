package com.petshop.service.pms;

import com.petshop.dto.pms.ServiceStandardUpdateRequest;
import com.petshop.entity.pms.PmsServiceStandard;

import java.util.List;

/**
 * 服务标准服务接口
 */
public interface PmsServiceStandardService {

    /**
     * 根据商家 ID 查询服务标准列表
     *
     * @param merchantId 商家 ID
     * @return 服务标准列表
     */
    List<PmsServiceStandard> findByMerchantId(Integer merchantId);

    /**
     * 根据服务项目 ID 查询服务标准
     *
     * @param serviceItemId 服务项目 ID
     * @return 服务标准列表
     */
    List<PmsServiceStandard> findByServiceItemId(Integer serviceItemId);

    /**
     * 根据 ID 查询服务标准
     *
     * @param id 服务标准 ID
     * @return 服务标准信息
     */
    PmsServiceStandard findById(Integer id);

    /**
     * 根据 ID 查询服务标准，同时加载商家信息
     *
     * @param id 服务标准 ID
     * @return 服务标准信息
     */
    PmsServiceStandard findByIdWithMerchant(Integer id);

    /**
     * 为服务项目创建服务标准
     *
     * @param serviceItemId 服务项目 ID
     * @param request 服务标准请求
     * @param merchantId 商家 ID
     * @return 创建的服务标准
     */
    PmsServiceStandard create(Integer serviceItemId, ServiceStandardUpdateRequest request, Integer merchantId);

    /**
     * 更新服务标准
     *
     * @param id 服务标准 ID
     * @param request 服务标准请求
     * @param merchantId 商家 ID
     * @return 更新后的服务标准
     */
    PmsServiceStandard update(Integer id, ServiceStandardUpdateRequest request, Integer merchantId);

    /**
     * 删除服务标准
     *
     * @param id 服务标准 ID
     * @param merchantId 商家 ID
     */
    void delete(Integer id, Integer merchantId);

    /**
     * 批量更新服务标准状态
     *
     * @param ids 服务标准 ID 列表
     * @param status 状态
     * @param merchantId 商家 ID
     * @return 更新的记录数
     */
    int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId);

    /**
     * 发布服务标准
     *
     * @param id 服务标准 ID
     * @param merchantId 商家 ID
     */
    void publish(Integer id, Integer merchantId);

    /**
     * 归档服务标准
     *
     * @param id 服务标准 ID
     * @param merchantId 商家 ID
     */
    void archive(Integer id, Integer merchantId);
}
