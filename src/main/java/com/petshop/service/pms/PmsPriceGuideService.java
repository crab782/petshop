package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsPriceGuide;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

/**
 * 定价指导服务接口
 */
public interface PmsPriceGuideService {

    /**
     * 分页查询定价指导列表
     *
     * @param serviceCategoryId 服务分类 ID
     * @param status 状态
     * @param pageable 分页参数
     * @return 定价指导分页数据
     */
    Page<PmsPriceGuide> listPriceGuides(Integer serviceCategoryId, Integer status, Pageable pageable);

    /**
     * 根据 ID 查询定价指导
     *
     * @param id 定价指导 ID
     * @return 定价指导信息
     */
    PmsPriceGuide getById(Integer id);

    /**
     * 创建定价指导
     *
     * @param priceGuide 定价指导信息
     * @return 创建的定价指导
     */
    PmsPriceGuide create(PmsPriceGuide priceGuide);

    /**
     * 更新定价指导
     *
     * @param priceGuide 定价指导信息
     * @return 更新后的定价指导
     */
    PmsPriceGuide update(PmsPriceGuide priceGuide);

    /**
     * 删除定价指导
     *
     * @param id 定价指导 ID
     */
    void delete(Integer id);

    /**
     * 批量更新定价指导状态
     *
     * @param ids 定价指导 ID 列表
     * @param status 状态
     */
    void batchUpdateStatus(List<Integer> ids, Integer status);

    /**
     * 查询价格区间统计
     *
     * @param serviceCategoryId 服务分类 ID
     * @return 价格区间统计信息
     */
    Map<String, Object> getPriceRangeStats(Integer serviceCategoryId);

    /**
     * 设置指导价
     *
     * @param id 定价指导 ID
     * @param guidePrice 指导价格
     */
    void setGuidePrice(Integer id, Double guidePrice);

    /**
     * 根据服务分类查询定价指导
     *
     * @param serviceCategoryId 服务分类 ID
     * @return 定价指导列表
     */
    List<PmsPriceGuide> listByServiceCategoryId(Integer serviceCategoryId);
}
