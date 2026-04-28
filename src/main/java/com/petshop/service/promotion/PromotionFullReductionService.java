package com.petshop.service.promotion;

import com.petshop.dto.promotion.PromotionFullReductionDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * 满减活动服务接口
 */
public interface PromotionFullReductionService {

    /**
     * 根据 ID 获取满减活动
     */
    PromotionFullReductionDTO getById(Integer id);

    /**
     * 获取商家所有满减活动
     */
    List<PromotionFullReductionDTO> getByMerchantId(Integer merchantId);

    /**
     * 分页获取满减活动列表
     */
    Page<PromotionFullReductionDTO> getAll(Pageable pageable);

    /**
     * 搜索满减活动
     */
    Page<PromotionFullReductionDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable);

    /**
     * 创建满减活动
     */
    PromotionFullReductionDTO create(PromotionFullReductionDTO dto);

    /**
     * 更新满减活动
     */
    PromotionFullReductionDTO update(PromotionFullReductionDTO dto);

    /**
     * 删除满减活动
     */
    void delete(Integer id);

    /**
     * 批量删除满减活动
     */
    void batchDelete(List<Integer> ids);

    /**
     * 开始活动
     */
    PromotionFullReductionDTO start(Integer id);

    /**
     * 结束活动
     */
    PromotionFullReductionDTO end(Integer id);

    /**
     * 验证是否满足满减条件
     */
    boolean checkEligibility(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity, Integer userId);

    /**
     * 计算优惠金额
     */
    BigDecimal calculateDiscount(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity);
}
