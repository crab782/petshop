package com.petshop.service.promotion.impl;

import com.petshop.service.promotion.PromotionDiscountService;

import com.petshop.dto.promotion.PromotionDiscountDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PromotionDiscountServiceImpl implements PromotionDiscountService {

    @Override
    public PromotionDiscountDTO getById(Integer id) {
        return null;
    }

    @Override
    public List<PromotionDiscountDTO> getByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public Page<PromotionDiscountDTO> getAll(Pageable pageable) {
        return null;
    }

    @Override
    public Page<PromotionDiscountDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable) {
        return null;
    }

    @Override
    public PromotionDiscountDTO create(PromotionDiscountDTO dto) {
        return null;
    }

    @Override
    public PromotionDiscountDTO update(PromotionDiscountDTO dto) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO
    }

    @Override
    public PromotionDiscountDTO start(Integer id) {
        return null;
    }

    @Override
    public PromotionDiscountDTO end(Integer id) {
        return null;
    }

    @Override
    public boolean checkEligibility(Integer promotionId, BigDecimal orderAmount, Integer userId) {
        return false;
    }

    @Override
    public BigDecimal calculateDiscount(Integer promotionId, BigDecimal orderAmount) {
        return null;
    }

}