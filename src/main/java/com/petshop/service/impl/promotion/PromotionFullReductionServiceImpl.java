package com.petshop.service.impl.promotion;

import com.petshop.dto.promotion.PromotionFullReductionDTO;
import com.petshop.entity.promotion.PromotionFullReduction;
import com.petshop.mapper.promotion.PromotionFullReductionMapper;
import com.petshop.mapper.promotion.PromotionUsageLogMapper;
import com.petshop.service.promotion.PromotionFullReductionService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 满减活动服务实现
 */
@Service
public class PromotionFullReductionServiceImpl implements PromotionFullReductionService {

    @Autowired
    private PromotionFullReductionMapper fullReductionMapper;

    @Autowired
    private PromotionUsageLogMapper usageLogMapper;

    @Override
    public PromotionFullReductionDTO getById(Integer id) {
        PromotionFullReduction entity = fullReductionMapper.selectById(id);
        if (entity == null) {
            return null;
        }
        return convertToDTO(entity);
    }

    @Override
    public List<PromotionFullReductionDTO> getByMerchantId(Integer merchantId) {
        List<PromotionFullReduction> entities = fullReductionMapper.selectByMerchantId(merchantId);
        return entities.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public Page<PromotionFullReductionDTO> getAll(Pageable pageable) {
        List<PromotionFullReduction> entities = fullReductionMapper.selectList(null);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), entities.size());
        List<PromotionFullReductionDTO> dtos = entities.stream()
                .skip(start)
                .limit(pageable.getPageSize())
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return new PageImpl<>(dtos, pageable, entities.size());
    }

    @Override
    public Page<PromotionFullReductionDTO> search(Integer merchantId, String keyword, Integer status, Pageable pageable) {
        List<PromotionFullReduction> entities;
        if (merchantId != null) {
            if (status != null) {
                entities = fullReductionMapper.selectByMerchantIdAndStatus(merchantId, status);
            } else {
                entities = fullReductionMapper.selectByMerchantId(merchantId);
            }
        } else {
            entities = fullReductionMapper.selectList(null);
        }

        if (keyword != null && !keyword.isEmpty()) {
            final String keywordLower = keyword.toLowerCase();
            entities = entities.stream()
                    .filter(e -> e.getActivityName().toLowerCase().contains(keywordLower))
                    .collect(Collectors.toList());
        }

        if (status != null) {
            final Integer finalStatus = status;
            entities = entities.stream()
                    .filter(e -> e.getStatus().equals(finalStatus))
                    .collect(Collectors.toList());
        }

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), entities.size());
        List<PromotionFullReductionDTO> dtos = entities.stream()
                .skip(start)
                .limit(pageable.getPageSize())
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return new PageImpl<>(dtos, pageable, entities.size());
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO create(PromotionFullReductionDTO dto) {
        PromotionFullReduction entity = convertToEntity(dto);
        entity.setStatus(0);
        entity.setUsedCount(0);
        entity.setCreatedAt(LocalDateTime.now());
        fullReductionMapper.insert(entity);
        return convertToDTO(entity);
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO update(PromotionFullReductionDTO dto) {
        PromotionFullReduction entity = fullReductionMapper.selectById(dto.getId());
        if (entity == null) {
            throw new RuntimeException("活动不存在");
        }
        BeanUtils.copyProperties(dto, entity, "id", "createdAt", "createdBy");
        entity.setUpdatedAt(LocalDateTime.now());
        fullReductionMapper.updateById(entity);
        return convertToDTO(entity);
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        fullReductionMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        ids.forEach(this::delete);
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO start(Integer id) {
        PromotionFullReduction entity = fullReductionMapper.selectById(id);
        if (entity == null) {
            throw new RuntimeException("活动不存在");
        }
        entity.setStatus(1);
        entity.setUpdatedAt(LocalDateTime.now());
        fullReductionMapper.updateById(entity);
        return convertToDTO(entity);
    }

    @Override
    @Transactional
    public PromotionFullReductionDTO end(Integer id) {
        PromotionFullReduction entity = fullReductionMapper.selectById(id);
        if (entity == null) {
            throw new RuntimeException("活动不存在");
        }
        entity.setStatus(2);
        entity.setUpdatedAt(LocalDateTime.now());
        fullReductionMapper.updateById(entity);
        return convertToDTO(entity);
    }

    @Override
    public boolean checkEligibility(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity, Integer userId) {
        PromotionFullReduction promotion = fullReductionMapper.selectById(promotionId);
        if (promotion == null || promotion.getStatus() != 1) {
            return false;
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(promotion.getStartTime()) || now.isAfter(promotion.getEndTime())) {
            return false;
        }

        if (promotion.getTotalLimit() != null && promotion.getUsedCount() >= promotion.getTotalLimit()) {
            return false;
        }

        if (promotion.getPerUserLimit() != null && promotion.getPerUserLimit() > 0) {
            int userUsage = usageLogMapper.countUserUsageInPeriod(
                    userId, 1, promotionId, promotion.getStartTime(), promotion.getEndTime());
            if (userUsage >= promotion.getPerUserLimit()) {
                return false;
            }
        }

        if (promotion.getActivityType() == 1) {
            return orderAmount.compareTo(promotion.getThresholdAmount()) >= 0;
        } else if (promotion.getActivityType() == 2) {
            return orderQuantity >= promotion.getThresholdQuantity();
        }

        return false;
    }

    @Override
    public BigDecimal calculateDiscount(Integer promotionId, BigDecimal orderAmount, Integer orderQuantity) {
        PromotionFullReduction promotion = fullReductionMapper.selectById(promotionId);
        if (promotion == null || promotion.getStatus() != 1) {
            return BigDecimal.ZERO;
        }

        BigDecimal discount = BigDecimal.ZERO;

        if (promotion.getActivityType() == 1 && orderAmount.compareTo(promotion.getThresholdAmount()) >= 0) {
            discount = promotion.getReductionAmount();
        } else if (promotion.getActivityType() == 2 && orderQuantity >= promotion.getThresholdQuantity()) {
            int times = orderQuantity / promotion.getThresholdQuantity();
            discount = promotion.getReductionAmount().multiply(BigDecimal.valueOf(times));
        }

        if (promotion.getMaxDiscountAmount() != null && discount.compareTo(promotion.getMaxDiscountAmount()) > 0) {
            discount = promotion.getMaxDiscountAmount();
        }

        if (discount.compareTo(orderAmount) > 0) {
            discount = orderAmount;
        }

        return discount;
    }

    private PromotionFullReductionDTO convertToDTO(PromotionFullReduction entity) {
        PromotionFullReductionDTO dto = new PromotionFullReductionDTO();
        BeanUtils.copyProperties(entity, dto);
        return dto;
    }

    private PromotionFullReduction convertToEntity(PromotionFullReductionDTO dto) {
        PromotionFullReduction entity = new PromotionFullReduction();
        BeanUtils.copyProperties(dto, entity);
        return entity;
    }
}
