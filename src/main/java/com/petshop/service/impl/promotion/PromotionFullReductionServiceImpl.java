package com.petshop.service.impl.promotion;

import com.petshop.service.impl.promotion.PromotionFullReductionServiceImpl;


import com.petshop.dto.promotion.PromotionFullReductionDTO;
import com.petshop.service.promotion.PromotionFullReductionService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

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
        return new Page<>();
    }

    @Override
    public Page<PromotionFullReductionDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable) {
        return new Page<>();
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
        // TODO: implement
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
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
        return 0;
    }
}
