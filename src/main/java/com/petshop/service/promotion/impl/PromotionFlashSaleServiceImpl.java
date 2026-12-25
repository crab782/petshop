package com.petshop.service.promotion.impl;

import com.petshop.service.promotion.PromotionFlashSaleService;

import com.petshop.dto.promotion.PromotionFlashSaleDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class PromotionFlashSaleServiceImpl implements PromotionFlashSaleService {

    @Override
    public PromotionFlashSaleDTO getById(Integer id) {
        return null;
    }

    @Override
    public List<PromotionFlashSaleDTO> getByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public Page<PromotionFlashSaleDTO> getAll(Pageable pageable) {
        return null;
    }

    @Override
    public Page<PromotionFlashSaleDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable) {
        return null;
    }

    @Override
    public PromotionFlashSaleDTO create(PromotionFlashSaleDTO dto) {
        return null;
    }

    @Override
    public PromotionFlashSaleDTO update(PromotionFlashSaleDTO dto) {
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
    public PromotionFlashSaleDTO start(Integer id) {
        return null;
    }

    @Override
    public PromotionFlashSaleDTO end(Integer id) {
        return null;
    }

    @Override
    public Map<String, Object> joinFlashSale(Integer flashId, Integer userId, Integer quantity) {
        return Map.of();
    }

    @Override
    public List<Map<String, Object>> getFlashOrders(Integer flashId) {
        return List.of();
    }

    @Override
    public Map<String, Object> getStatistics(Integer flashId) {
        return Map.of();
    }

    @Override
    public List<PromotionFlashSaleDTO> getActiveFlashSales() {
        return List.of();
    }

}