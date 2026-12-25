package com.petshop.service.promotion.impl;

import com.petshop.service.promotion.PromotionGroupBuyingService;

import com.petshop.dto.promotion.PromotionGroupBuyingDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class PromotionGroupBuyingServiceImpl implements PromotionGroupBuyingService {

    @Override
    public PromotionGroupBuyingDTO getById(Integer id) {
        return null;
    }

    @Override
    public List<PromotionGroupBuyingDTO> getByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public Page<PromotionGroupBuyingDTO> getAll(Pageable pageable) {
        return null;
    }

    @Override
    public Page<PromotionGroupBuyingDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable) {
        return null;
    }

    @Override
    public PromotionGroupBuyingDTO create(PromotionGroupBuyingDTO dto) {
        return null;
    }

    @Override
    public PromotionGroupBuyingDTO update(PromotionGroupBuyingDTO dto) {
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
    public PromotionGroupBuyingDTO start(Integer id) {
        return null;
    }

    @Override
    public PromotionGroupBuyingDTO end(Integer id) {
        return null;
    }

    @Override
    public Map<String, Object> joinGroupBuying(Integer groupId, Integer userId, Integer quantity, String groupNo) {
        return Map.of();
    }

    @Override
    public List<Map<String, Object>> getGroupOrders(Integer groupId) {
        return List.of();
    }

    @Override
    public Map<String, Object> getStatistics(Integer groupId) {
        return Map.of();
    }

    @Override
    public void checkGroupSuccess(Integer groupNo) {
        // TODO
    }

    @Override
    public void handleGroupFailure(Integer groupNo) {
        // TODO
    }

}