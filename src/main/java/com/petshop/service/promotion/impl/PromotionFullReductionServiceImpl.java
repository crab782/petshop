package com.petshop.service.promotion.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.promotion.PromotionFullReductionDTO;
import com.petshop.entity.promotion.PromotionFullReduction;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.promotion.PromotionFullReductionMapper;
import com.petshop.service.promotion.PromotionFullReductionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PromotionFullReductionServiceImpl implements PromotionFullReductionService {

    @Autowired
    private PromotionFullReductionMapper fullReductionMapper;

    @Override
    public PromotionFullReductionDTO getById(Integer id) {
        PromotionFullReduction entity = id == null ? null : fullReductionMapper.selectById(id);
        return entity == null ? null : toDTO(entity);
    }

    @Override
    public List<PromotionFullReductionDTO> getByMerchantId(Integer merchantId) {
        if (merchantId == null) {
            return List.of();
        }
        return fullReductionMapper.selectByMerchantId(merchantId).stream()
                .map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public Page<PromotionFullReductionDTO> getAll(Pageable pageable) {
        return slice(fullReductionMapper.selectList(
                new LambdaQueryWrapper<PromotionFullReduction>()
                        .orderByDesc(PromotionFullReduction::getId))
                .stream().map(this::toDTO).collect(Collectors.toList()), pageable);
    }

    @Override
    public Page<PromotionFullReductionDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable) {
        LambdaQueryWrapper<PromotionFullReduction> query = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            query.eq(PromotionFullReduction::getMerchantId, merchantId);
        }
        if (keyword != null && !keyword.isBlank()) {
            query.like(PromotionFullReduction::getActivityName, keyword);
        }
        if (status != null) {
            query.eq(PromotionFullReduction::getStatus, status);
        }
        query.orderByDesc(PromotionFullReduction::getId);
        List<PromotionFullReductionDTO> all = fullReductionMapper.selectList(query)
                .stream().map(this::toDTO).collect(Collectors.toList());
        return slice(all, pageable);
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO create(PromotionFullReductionDTO dto) {
        if (dto == null || dto.getActivityName() == null || dto.getActivityName().isBlank()) {
            throw new BusinessException("活动名称不能为空");
        }
        if (dto.getThresholdAmount() == null || dto.getThresholdAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("满减门槛金额必须大于0");
        }
        if (dto.getReductionAmount() == null || dto.getReductionAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("满减金额必须大于0");
        }
        LocalDateTime now = LocalDateTime.now();
        PromotionFullReduction entity = new PromotionFullReduction();
        copyFields(dto, entity);
        entity.setId(null);
        entity.setUsedCount(0);
        entity.setStatus(dto.getStatus() == null ? 0 : dto.getStatus());
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        fullReductionMapper.insert(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO update(PromotionFullReductionDTO dto) {
        if (dto == null || dto.getId() == null) {
            throw new BusinessException("活动ID不能为空");
        }
        PromotionFullReduction entity = requireActivity(dto.getId());
        copyFields(dto, entity);
        entity.setId(dto.getId());
        entity.setUpdatedAt(LocalDateTime.now());
        fullReductionMapper.updateById(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        if (id != null) {
            fullReductionMapper.deleteById(id);
        }
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }
        fullReductionMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO start(Integer id) {
        PromotionFullReduction entity = requireActivity(id);
        entity.setStatus(1);
        if (entity.getStartTime() == null) {
            entity.setStartTime(LocalDateTime.now().minusSeconds(1));
        }
        entity.setUpdatedAt(LocalDateTime.now());
        fullReductionMapper.updateById(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO end(Integer id) {
        PromotionFullReduction entity = requireActivity(id);
        entity.setStatus(2);
        entity.setEndTime(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        fullReductionMapper.updateById(entity);
        return toDTO(entity);
    }

    @Override
    public boolean checkEligibility(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity, Integer userId) {
        PromotionFullReduction entity = promotionId == null ? null : fullReductionMapper.selectById(promotionId);
        if (entity == null || entity.getStatus() == null || entity.getStatus() != 1) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        if (entity.getStartTime() != null && now.isBefore(entity.getStartTime())) {
            return false;
        }
        if (entity.getEndTime() != null && now.isAfter(entity.getEndTime())) {
            return false;
        }
        BigDecimal amount = orderAmount == null ? BigDecimal.ZERO : orderAmount;
        if (entity.getThresholdAmount() != null && amount.compareTo(entity.getThresholdAmount()) < 0) {
            return false;
        }
        int quantity = orderQuantity == null ? 1 : orderQuantity;
        if (entity.getThresholdQuantity() != null && entity.getThresholdQuantity() > 0
                && quantity < entity.getThresholdQuantity()) {
            return false;
        }
        if (entity.getTotalLimit() != null && entity.getTotalLimit() > 0
                && (entity.getUsedCount() == null ? 0 : entity.getUsedCount()) >= entity.getTotalLimit()) {
            return false;
        }
        return true;
    }

    @Override
    public BigDecimal calculateDiscount(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity) {
        PromotionFullReduction entity = promotionId == null ? null : fullReductionMapper.selectById(promotionId);
        if (entity == null) {
            return BigDecimal.ZERO;
        }
        // 不校验用户维度的资格，但要求活动进行中且满足门槛
        if (!checkEligibility(promotionId, orderAmount, orderQuantity, null)) {
            return BigDecimal.ZERO;
        }
        BigDecimal discount = entity.getReductionAmount() == null ? BigDecimal.ZERO : entity.getReductionAmount();
        if (entity.getMaxDiscountAmount() != null && entity.getMaxDiscountAmount().compareTo(BigDecimal.ZERO) > 0
                && discount.compareTo(entity.getMaxDiscountAmount()) > 0) {
            discount = entity.getMaxDiscountAmount();
        }
        if (orderAmount != null && discount.compareTo(orderAmount) > 0) {
            discount = orderAmount;
        }
        return discount.max(BigDecimal.ZERO);
    }

    private PromotionFullReduction requireActivity(Integer id) {
        if (id == null) {
            throw new BusinessException("活动ID不能为空");
        }
        PromotionFullReduction entity = fullReductionMapper.selectById(id);
        if (entity == null) {
            throw new BusinessException("满减活动不存在");
        }
        return entity;
    }

    private void copyFields(PromotionFullReductionDTO dto, PromotionFullReduction entity) {
        entity.setMerchantId(dto.getMerchantId());
        entity.setActivityName(dto.getActivityName());
        entity.setActivityType(dto.getActivityType());
        entity.setThresholdAmount(dto.getThresholdAmount());
        entity.setThresholdQuantity(dto.getThresholdQuantity());
        entity.setReductionAmount(dto.getReductionAmount());
        entity.setMaxDiscountAmount(dto.getMaxDiscountAmount());
        entity.setApplicableScope(dto.getApplicableScope());
        entity.setApplicableProductIds(dto.getApplicableProductIds());
        entity.setApplicableCategoryIds(dto.getApplicableCategoryIds());
        entity.setTotalLimit(dto.getTotalLimit());
        entity.setPerUserLimit(dto.getPerUserLimit());
        entity.setStartTime(dto.getStartTime());
        entity.setEndTime(dto.getEndTime());
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }
        entity.setDescription(dto.getDescription());
    }

    private <T> Page<T> slice(List<T> all, Pageable pageable) {
        if (pageable == null || pageable.isUnpaged()) {
            return new PageImpl<>(all);
        }
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), all.size());
        List<T> content = start >= all.size() ? new ArrayList<>() : all.subList(start, end);
        return new PageImpl<>(content, pageable, all.size());
    }

    private PromotionFullReductionDTO toDTO(PromotionFullReduction e) {
        PromotionFullReductionDTO dto = new PromotionFullReductionDTO();
        dto.setId(e.getId());
        dto.setMerchantId(e.getMerchantId());
        dto.setActivityName(e.getActivityName());
        dto.setActivityType(e.getActivityType());
        dto.setThresholdAmount(e.getThresholdAmount());
        dto.setThresholdQuantity(e.getThresholdQuantity());
        dto.setReductionAmount(e.getReductionAmount());
        dto.setMaxDiscountAmount(e.getMaxDiscountAmount());
        dto.setApplicableScope(e.getApplicableScope());
        dto.setApplicableProductIds(e.getApplicableProductIds());
        dto.setApplicableCategoryIds(e.getApplicableCategoryIds());
        dto.setTotalLimit(e.getTotalLimit());
        dto.setUsedCount(e.getUsedCount());
        dto.setPerUserLimit(e.getPerUserLimit());
        dto.setStartTime(e.getStartTime());
        dto.setEndTime(e.getEndTime());
        dto.setStatus(e.getStatus());
        dto.setDescription(e.getDescription());
        dto.setCreatedAt(e.getCreatedAt());
        dto.setUpdatedAt(e.getUpdatedAt());
        return dto;
    }
}
