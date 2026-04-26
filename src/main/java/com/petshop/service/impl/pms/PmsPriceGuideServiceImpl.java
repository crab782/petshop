package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.pms.PmsPriceGuide;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsPriceGuideMapper;
import com.petshop.service.pms.PmsPriceGuideService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 定价指导服务实现类
 */
@Slf4j
@Service
public class PmsPriceGuideServiceImpl implements PmsPriceGuideService {

    @Resource
    private PmsPriceGuideMapper priceGuideMapper;

    @Override
    public Page<PmsPriceGuide> listPriceGuides(Integer serviceCategoryId, Integer status, Pageable pageable) {
        Page<PmsPriceGuide> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        if (serviceCategoryId != null) {
            wrapper.eq(PmsPriceGuide::getServiceCategoryId, serviceCategoryId);
        }
        if (status != null) {
            wrapper.eq(PmsPriceGuide::getStatus, status);
        }
        wrapper.orderByDesc(PmsPriceGuide::getCreatedAt);
        
        return priceGuideMapper.selectPage(page, wrapper);
    }

    @Override
    public PmsPriceGuide getById(Integer id) {
        PmsPriceGuide priceGuide = priceGuideMapper.selectById(id);
        if (priceGuide == null) {
            throw new ResourceNotFoundException("定价指导不存在");
        }
        return priceGuide;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsPriceGuide create(PmsPriceGuide priceGuide) {
        priceGuide.setCreatedAt(LocalDateTime.now());
        priceGuide.setStatus(priceGuide.getStatus() != null ? priceGuide.getStatus() : 1);
        
        priceGuideMapper.insert(priceGuide);
        log.info("创建定价指导，serviceName: {}, minPrice: {}, maxPrice: {}", 
                priceGuide.getServiceName(), priceGuide.getMinPrice(), priceGuide.getMaxPrice());
        return priceGuide;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsPriceGuide update(PmsPriceGuide priceGuide) {
        PmsPriceGuide existPriceGuide = getById(priceGuide.getId());
        
        if (priceGuide.getServiceName() != null) {
            existPriceGuide.setServiceName(priceGuide.getServiceName());
        }
        if (priceGuide.getServiceCategoryId() != null) {
            existPriceGuide.setServiceCategoryId(priceGuide.getServiceCategoryId());
        }
        if (priceGuide.getMinPrice() != null) {
            existPriceGuide.setMinPrice(priceGuide.getMinPrice());
        }
        if (priceGuide.getMaxPrice() != null) {
            existPriceGuide.setMaxPrice(priceGuide.getMaxPrice());
        }
        if (priceGuide.getGuidePrice() != null) {
            existPriceGuide.setGuidePrice(priceGuide.getGuidePrice());
        }
        if (priceGuide.getDescription() != null) {
            existPriceGuide.setDescription(priceGuide.getDescription());
        }
        if (priceGuide.getStatus() != null) {
            existPriceGuide.setStatus(priceGuide.getStatus());
        }
        
        existPriceGuide.setUpdatedAt(LocalDateTime.now());
        priceGuideMapper.updateById(existPriceGuide);
        log.info("更新定价指导，priceGuideId: {}", priceGuide.getId());
        return existPriceGuide;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        PmsPriceGuide priceGuide = getById(id);
        priceGuideMapper.deleteById(id);
        log.info("删除定价指导，priceGuideId: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchUpdateStatus(List<Integer> ids, Integer status) {
        for (Integer id : ids) {
            try {
                PmsPriceGuide priceGuide = getById(id);
                priceGuide.setStatus(status);
                priceGuide.setUpdatedAt(LocalDateTime.now());
                priceGuideMapper.updateById(priceGuide);
            } catch (Exception e) {
                log.error("批量更新状态失败，priceGuideId: {}, error: {}", id, e.getMessage());
            }
        }
        log.info("批量更新定价指导状态，count: {}, status: {}", ids.size(), status);
    }

    @Override
    public Map<String, Object> getPriceRangeStats(Integer serviceCategoryId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceCategoryId, serviceCategoryId)
               .eq(PmsPriceGuide::getStatus, 1)
               .isNotNull(PmsPriceGuide::getMinPrice())
               .isNotNull(PmsPriceGuide::getMaxPrice());
        
        List<PmsPriceGuide> priceGuides = priceGuideMapper.selectList(wrapper);
        
        if (priceGuides.isEmpty()) {
            Map<String, Object> result = new HashMap<>();
            result.put("minPrice", 0);
            result.put("maxPrice", 0);
            result.put("avgPrice", 0);
            result.put("guidePrice", 0);
            return result;
        }
        
        BigDecimal minPrice = priceGuides.stream()
            .map(PmsPriceGuide::getMinPrice)
            .filter(Objects::nonNull)
            .min(BigDecimal::compareTo)
            .orElse(BigDecimal.ZERO);
        
        BigDecimal maxPrice = priceGuides.stream()
            .map(PmsPriceGuide::getMaxPrice)
            .filter(Objects::nonNull)
            .max(BigDecimal::compareTo)
            .orElse(BigDecimal.ZERO);
        
        BigDecimal avgPrice = priceGuides.stream()
            .map(pg -> pg.getMinPrice().add(pg.getMaxPrice()).divide(BigDecimal.valueOf(2)))
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(BigDecimal.valueOf(priceGuides.size()), 2, RoundingMode.HALF_UP);
        
        BigDecimal guidePrice = priceGuides.stream()
            .map(PmsPriceGuide::getGuidePrice)
            .filter(Objects::nonNull)
            .findFirst()
            .orElse(BigDecimal.ZERO);
        
        Map<String, Object> result = new HashMap<>();
        result.put("minPrice", minPrice);
        result.put("maxPrice", maxPrice);
        result.put("avgPrice", avgPrice);
        result.put("guidePrice", guidePrice);
        result.put("totalCount", priceGuides.size());
        
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void setGuidePrice(Integer id, Double guidePrice) {
        PmsPriceGuide priceGuide = getById(id);
        priceGuide.setGuidePrice(guidePrice);
        priceGuide.setUpdatedAt(LocalDateTime.now());
        priceGuideMapper.updateById(priceGuide);
        log.info("设置指导价，priceGuideId: {}, guidePrice: {}", id, guidePrice);
    }

    @Override
    public List<PmsPriceGuide> listByServiceCategoryId(Integer serviceCategoryId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceCategoryId, serviceCategoryId)
               .eq(PmsPriceGuide::getStatus, 1)
               .orderByAsc(PmsPriceGuide::getSort);
        return priceGuideMapper.selectList(wrapper);
    }
}
