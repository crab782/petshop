package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.PriceGuideRequest;
import com.petshop.entity.pms.PmsPriceGuide;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsPriceGuideMapper;
import com.petshop.service.pms.PmsPriceGuideService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class PmsPriceGuideServiceImpl extends ServiceImpl<PmsPriceGuideMapper, PmsPriceGuide> implements PmsPriceGuideService {

    @Override
    public Page<PmsPriceGuide> listPriceGuides(Integer serviceItemId, Integer merchantId, String priceType, String region, Integer status, Pageable pageable) {
        Page<PmsPriceGuide> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        if (serviceItemId != null) {
            wrapper.eq(PmsPriceGuide::getServiceItemId, serviceItemId);
        }
        if (merchantId != null) {
            wrapper.eq(PmsPriceGuide::getMerchantId, merchantId);
        }
        if (priceType != null) {
            wrapper.eq(PmsPriceGuide::getPriceType, priceType);
        }
        if (region != null) {
            wrapper.eq(PmsPriceGuide::getRegion, region);
        }
        if (status != null) {
            wrapper.eq(PmsPriceGuide::getStatus, status);
        }
        wrapper.orderByDesc(PmsPriceGuide::getCreatedAt);
        
        return baseMapper.selectPage(page, wrapper);
    }

    @Override
    public PmsPriceGuide getById(Integer id) {
        PmsPriceGuide priceGuide = baseMapper.selectById(id);
        if (priceGuide == null) {
            throw new ResourceNotFoundException("定价指导不存在");
        }
        return priceGuide;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsPriceGuide create(PriceGuideRequest request) {
        PmsPriceGuide priceGuide = new PmsPriceGuide();
        BeanUtils.copyProperties(request, priceGuide);
        priceGuide.setCreatedAt(LocalDateTime.now());
        priceGuide.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        
        baseMapper.insert(priceGuide);
        log.info("创建定价指导，serviceId: {}, minPrice: {}, maxPrice: {}", 
                 request.getServiceId(), request.getMinPrice(), request.getMaxPrice());
        return priceGuide;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsPriceGuide update(Integer id, PriceGuideRequest request) {
        PmsPriceGuide existPriceGuide = getById(id);
        
        if (request.getMinPrice() != null) {
            existPriceGuide.setMinPrice(request.getMinPrice());
        }
        if (request.getMaxPrice() != null) {
            existPriceGuide.setMaxPrice(request.getMaxPrice());
        }
        if (request.getGuidePrice() != null) {
            existPriceGuide.setRecommendedPrice(request.getGuidePrice());
        }
        if (request.getDescription() != null) {
            existPriceGuide.setRegion(request.getDescription());
        }
        if (request.getStatus() != null) {
            existPriceGuide.setStatus(request.getStatus());
        }
        
        existPriceGuide.setUpdatedAt(LocalDateTime.now());
        baseMapper.updateById(existPriceGuide);
        log.info("更新定价指导，priceGuideId: {}", id);
        return existPriceGuide;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        PmsPriceGuide priceGuide = getById(id);
        baseMapper.deleteById(id);
        log.info("删除定价指导，priceGuideId: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            try {
                baseMapper.deleteById(id);
            } catch (Exception e) {
                log.error("批量删除失败，priceGuideId: {}, error: {}", id, e.getMessage());
            }
        }
        log.info("批量删除定价指导，count: {}", ids.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateStatus(Integer id, Integer status) {
        PmsPriceGuide priceGuide = getById(id);
        priceGuide.setStatus(status);
        priceGuide.setUpdatedAt(LocalDateTime.now());
        baseMapper.updateById(priceGuide);
        log.info("更新定价指导状态，priceGuideId: {}, status: {}", id, status);
    }

    @Override
    public List<PmsPriceGuide> listByServiceItemId(Integer serviceItemId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceItemId, serviceItemId)
               .eq(PmsPriceGuide::getStatus, 1);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<PmsPriceGuide> listByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getMerchantId, merchantId)
               .eq(PmsPriceGuide::getStatus, 1);
        return baseMapper.selectList(wrapper);
    }

    @Override
    public List<PmsPriceGuide> listValidPriceGuides(Integer serviceItemId, Integer merchantId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceItemId, serviceItemId)
               .eq(PmsPriceGuide::getStatus, 1);
        if (merchantId != null) {
            wrapper.eq(PmsPriceGuide::getMerchantId, merchantId);
        }
        return baseMapper.selectList(wrapper);
    }

    @Override
    public BigDecimal[] getPriceRangeStats(Integer serviceItemId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceItemId, serviceItemId)
               .eq(PmsPriceGuide::getStatus, 1);
        
        List<PmsPriceGuide> priceGuides = baseMapper.selectList(wrapper);
        
        if (priceGuides.isEmpty()) {
            return new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO};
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
            .filter(pg -> pg.getMinPrice() != null && pg.getMaxPrice() != null)
            .map(pg -> pg.getMinPrice().add(pg.getMaxPrice()).divide(new BigDecimal("2")))
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(new BigDecimal(Math.max(1, priceGuides.size())), 2, BigDecimal.ROUND_HALF_UP);
        
        return new BigDecimal[]{minPrice, maxPrice, avgPrice};
    }

    @Override
    public boolean isPriceReasonable(Integer serviceItemId, BigDecimal price) {
        if (price == null || serviceItemId == null) {
            return false;
        }
        
        BigDecimal[] priceRange = getPriceRangeStats(serviceItemId);
        if (priceRange == null || priceRange.length < 2) {
            return true;
        }
        
        BigDecimal minPrice = priceRange[0];
        BigDecimal maxPrice = priceRange[1];
        
        BigDecimal lowerBound = minPrice.multiply(new BigDecimal("0.8"));
        BigDecimal upperBound = maxPrice.multiply(new BigDecimal("1.2"));
        
        return price.compareTo(lowerBound) >= 0 && price.compareTo(upperBound) <= 0;
    }
}
