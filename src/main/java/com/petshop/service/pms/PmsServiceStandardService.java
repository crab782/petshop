package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceStandardRequest;
import com.petshop.dto.pms.ServiceStandardUpdateRequest;
import com.petshop.entity.pms.PmsServiceStandard;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.util.List;

/**
 * 服务标准服务接口
 * 用于管理服务标准体系
 */
public interface PmsServiceStandardService extends IService<PmsServiceStandard> {

    /**
     * 分页查询服务标准列表
     *
     * @param merchantId 商家 ID
     * @param serviceItemId 服务项 ID
     * @param standardType 标准类型
     * @param status 状态
     * @param pageable 分页参数
     * @return 标准列表分页数据
     */
    Page<PmsServiceStandard> listStandards(Integer merchantId, Integer serviceItemId, String standardType, Integer status, Pageable pageable);

    /**
     * 根据 ID 查询标准详情
     *
     * @param id 标准 ID
     * @return 标准详情
     */
    PmsServiceStandard getById(Integer id);

    /**
     * 创建服务标准
     *
     * @param request 标准请求
     * @param merchantId 商家 ID
     * @return 创建的标准
     */
    PmsServiceStandard create(ServiceStandardRequest request, Integer merchantId);

    /**
     * 创建服务标准（使用 UpdateRequest）
     *
     * @param request 标准更新请求
     * @param merchantId 商家 ID
     * @return 创建的标准
     */
    PmsServiceStandard create(ServiceStandardUpdateRequest request, Integer merchantId);

    /**
     * 更新服务标准
     *
     * @param id 标准 ID
     * @param request 标准请求
     * @return 更新后的标准
     */
    PmsServiceStandard update(Integer id, ServiceStandardRequest request);

    /**
     * 更新服务标准（使用 UpdateRequest）
     *
     * @param id 标准 ID
     * @param request 标准更新请求
     * @return 更新后的标准
     */
    PmsServiceStandard update(Integer id, ServiceStandardUpdateRequest request);

    /**
     * 删除服务标准
     *
     * @param id 标准 ID
     */
    void delete(Integer id);

    /**
     * 批量删除标准
     *
     * @param ids 标准 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 更新标准状态
     *
     * @param id 标准 ID
     * @param status 状态
     */
    void updateStatus(Integer id, Integer status);

    /**
     * 根据服务项 ID 查询标准列表
     *
     * @param serviceItemId 服务项 ID
     * @return 标准列表
     */
    List<PmsServiceStandard> listByServiceItemId(Integer serviceItemId);

    /**
     * 根据服务项 ID 查询标准列表（别名）
     *
     * @param serviceItemId 服务项 ID
     * @return 标准列表
     */
    default List<PmsServiceStandard> findByServiceItemId(Integer serviceItemId) {
        return listByServiceItemId(serviceItemId);
    }

    /**
     * 根据商家 ID 查询标准列表
     *
     * @param merchantId 商家 ID
     * @return 标准列表
     */
    List<PmsServiceStandard> listByMerchantId(Integer merchantId);

    /**
     * 查询强制性标准
     *
     * @param merchantId 商家 ID
     * @return 强制性标准列表
     */
    List<PmsServiceStandard> listMandatoryStandards(Integer merchantId);
}
