package com.petshop.service.promotion.impl;

import com.petshop.service.promotion.PromotionFullReductionService;

import com.petshop.dto.promotion.PromotionFullReductionDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PromotionFullReductionServiceImpl implements PromotionFullReductionService {

    @Override
    public PromotionFullReductionDTO getById(Integer id) {
        return null;
    }

    @Override
    public List<PromotionFullReductionDTO> getByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public Page<PromotionFullReductionDTO> getAll(Pageable pageable) {
        return null;
    }

    @Override
    public Page<PromotionFullReductionDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable) {
        return null;
    }

    @Override
    public PromotionFullReductionDTO create(PromotionFullReductionDTO dto) {
        return null;
    }

    @Override
    public PromotionFullReductionDTO update(PromotionFullReductionDTO dto) {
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
    public PromotionFullReductionDTO start(Integer id) {
        return null;
    }

    @Override
    public PromotionFullReductionDTO end(Integer id) {
        return null;
    }

    @Override
    public boolean checkEligibility(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity, Integer userId) {
        return false;
    }

    @Override
    public BigDecimal calculateDiscount(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity) {
        return null;
    }

}