package com.petshop.service.promotion;

import com.petshop.dto.promotion.PromotionDiscountDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.util.List;

/**
 * 折扣活动服务接口
 */
public interface PromotionDiscountService {

    /**
     * 根据 ID 获取折扣活动
     */
    PromotionDiscountDTO getById(Integer id);

    /**
     * 获取商家所有折扣活动
     */
    List<PromotionDiscountDTO> getByMerchantId(Integer merchantId);

    /**
     * 分页获取折扣活动列表
     */
    Page<PromotionDiscountDTO> getAll(Pageable pageable);

    /**
     * 搜索折扣活动
     */
    Page<PromotionDiscountDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable);

    /**
     * 创建折扣活动
     */
    PromotionDiscountDTO create(PromotionDiscountDTO dto);

    /**
     * 更新折扣活动
     */
    PromotionDiscountDTO update(PromotionDiscountDTO dto);

    /**
     * 删除折扣活动
     */
    void delete(Integer id);

    /**
     * 批量删除折扣活动
     */
    void batchDelete(List<Integer> ids);

    /**
     * 开始活动
     */
    PromotionDiscountDTO start(Integer id);

    /**
     * 结束活动
     */
    PromotionDiscountDTO end(Integer id);

    /**
     * 验证是否满足折扣条件
     */
    boolean checkEligibility(Integer promotionId, BigDecimal orderAmount, Integer userId);

    /**
     * 计算优惠金额
     */
    BigDecimal calculateDiscount(Integer promotionId, BigDecimal orderAmount);
}
