package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.PriceGuideRequest;
import com.petshop.entity.pms.PmsPriceGuide;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * 价格指导服务接口
 * 用于管理服务价格指导体系
 */
public interface PmsPriceGuideService extends IService<PmsPriceGuide> {

    /**
     * 分页查询价格指导列表
     *
     * @param serviceItemId 服务项 ID
     * @param merchantId 商家 ID
     * @param priceType 价格类型
     * @param region 区域
     * @param status 状态
     * @param pageable 分页参数
     * @return 价格指导列表分页数据
     */
    Page<PmsPriceGuide> listPriceGuides(Integer serviceItemId, Integer merchantId, String priceType, String region, Integer status, Pageable pageable);

    /**
     * 根据 ID 查询价格指导详情
     *
     * @param id 价格指导 ID
     * @return 价格指导详情
     */
    PmsPriceGuide getById(Integer id);

    /**
     * 创建价格指导
     *
     * @param request 价格指导请求
     * @return 创建的价格指导
     */
    PmsPriceGuide create(PriceGuideRequest request);

    /**
     * 更新价格指导
     *
     * @param id 价格指导 ID
     * @param request 价格指导请求
     * @return 更新后的价格指导
     */
    PmsPriceGuide update(Integer id, PriceGuideRequest request);

    /**
     * 删除价格指导
     *
     * @param id 价格指导 ID
     */
    void delete(Integer id);

    /**
     * 批量删除价格指导
     *
     * @param ids 价格指导 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 更新价格指导状态
     *
     * @param id 价格指导 ID
     * @param status 状态
     */
    void updateStatus(Integer id, Integer status);

    /**
     * 根据服务项 ID 查询价格指导列表
     *
     * @param serviceItemId 服务项 ID
     * @return 价格指导列表
     */
    List<PmsPriceGuide> listByServiceItemId(Integer serviceItemId);

    /**
     * 根据商家 ID 查询价格指导列表
     *
     * @param merchantId 商家 ID
     * @return 价格指导列表
     */
    List<PmsPriceGuide> listByMerchantId(Integer merchantId);

    /**
     * 查询有效的价格指导（在有效期内且状态为启用）
     *
     * @param serviceItemId 服务项 ID
     * @param merchantId 商家 ID
     * @return 有效的价格指导列表
     */
    List<PmsPriceGuide> listValidPriceGuides(Integer serviceItemId, Integer merchantId);

    /**
     * 获取价格区间统计
     *
     * @param serviceItemId 服务项 ID
     * @return 价格区间统计 [minPrice, maxPrice, avgPrice]
     */
    BigDecimal[] getPriceRangeStats(Integer serviceItemId);

    /**
     * 检查价格是否合理
     *
     * @param serviceItemId 服务项 ID
     * @param price 价格
     * @return 是否合理
     */
    boolean isPriceReasonable(Integer serviceItemId, BigDecimal price);
}
