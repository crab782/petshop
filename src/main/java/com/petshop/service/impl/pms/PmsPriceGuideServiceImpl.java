package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.pms.PriceGuideRequest;
import com.petshop.entity.pms.PmsPriceGuide;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsPriceGuideMapper;
import com.petshop.service.pms.PmsPriceGuideService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class PmsPriceGuideServiceImpl extends ServiceImpl<PmsPriceGuideMapper, PmsPriceGuide> implements PmsPriceGuideService {

    @Resource
    private PmsPriceGuideMapper priceGuideMapper;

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
    public PmsPriceGuide create(PriceGuideRequest request) {
        PmsPriceGuide priceGuide = new PmsPriceGuide();
        priceGuide.setServiceCategoryId(request.getCategoryId());
        priceGuide.setRegion(request.getRegionCode());
        priceGuide.setMinPrice(request.getMinPrice());
        priceGuide.setMaxPrice(request.getMaxPrice());
        priceGuide.setGuidePrice(request.getGuidePrice());
        priceGuide.setDescription(request.getDescription());
        priceGuide.setMarketLevel(request.getMarketLevel());
        priceGuide.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        priceGuide.setEffectiveDate(request.getEffectiveDate());
        priceGuide.setExpiryDate(request.getExpiryDate());
        priceGuide.setCreatedAt(LocalDateTime.now());
        
        priceGuideMapper.insert(priceGuide);
        log.info("创建定价指导，categoryId: {}, regionCode: {}", 
                 priceGuide.getServiceCategoryId(), priceGuide.getRegion());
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
            existPriceGuide.setGuidePrice(request.getGuidePrice());
        }
        if (request.getDescription() != null) {
            existPriceGuide.setDescription(request.getDescription());
        }
        if (request.getMarketLevel() != null) {
            existPriceGuide.setMarketLevel(request.getMarketLevel());
        }
        if (request.getStatus() != null) {
            existPriceGuide.setStatus(request.getStatus());
        }
        if (request.getEffectiveDate() != null) {
            existPriceGuide.setEffectiveDate(request.getEffectiveDate());
        }
        if (request.getExpiryDate() != null) {
            existPriceGuide.setExpiryDate(request.getExpiryDate());
        }
        if (request.getCategoryId() != null) {
            existPriceGuide.setServiceCategoryId(request.getCategoryId());
        }
        if (request.getRegionCode() != null) {
            existPriceGuide.setRegion(request.getRegionCode());
        }
        
        existPriceGuide.setUpdatedAt(LocalDateTime.now());
        priceGuideMapper.updateById(existPriceGuide);
        log.info("更新定价指导，priceGuideId: {}", id);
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
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            try {
                priceGuideMapper.deleteById(id);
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
        priceGuideMapper.updateById(priceGuide);
        log.info("更新定价指导状态，priceGuideId: {}, status: {}", id, status);
    }

    @Override
    public List<PmsPriceGuide> listByServiceItemId(Integer serviceItemId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceItemId, serviceItemId)
               .eq(PmsPriceGuide::getStatus, 1)
               .orderByAsc(PmsPriceGuide::getSort);
        return priceGuideMapper.selectList(wrapper);
    }

    @Override
    public List<PmsPriceGuide> listByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getMerchantId, merchantId)
               .eq(PmsPriceGuide::getStatus, 1)
               .orderByAsc(PmsPriceGuide::getSort);
        return priceGuideMapper.selectList(wrapper);
    }

    @Override
    public List<PmsPriceGuide> listValidPriceGuides(Integer serviceItemId, Integer merchantId) {
        LocalDateTime now = LocalDateTime.now();
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceItemId, serviceItemId);
        if (merchantId != null) {
            wrapper.eq(PmsPriceGuide::getMerchantId, merchantId);
        }
        wrapper.eq(PmsPriceGuide::getStatus, 1)
               .le(PmsPriceGuide::getEffectiveDate, now)
               .ge(PmsPriceGuide::getExpiryDate, now)
               .orderByAsc(PmsPriceGuide::getSort);
        return priceGuideMapper.selectList(wrapper);
    }

    @Override
    public BigDecimal[] getPriceRangeStats(Integer serviceItemId) {
        LambdaQueryWrapper<PmsPriceGuide> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsPriceGuide::getServiceItemId, serviceItemId)
               .eq(PmsPriceGuide::getStatus, 1);
        
        List<PmsPriceGuide> priceGuides = priceGuideMapper.selectList(wrapper);
        
        if (priceGuides.isEmpty()) {
            return new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO};
        }
        
        BigDecimal minPrice = priceGuides.stream()
            .map(PmsPriceGuide::getMinPrice)
            .filter(p -> p != null)
            .min(BigDecimal::compareTo)
            .orElse(BigDecimal.ZERO);
        
        BigDecimal maxPrice = priceGuides.stream()
            .map(PmsPriceGuide::getMaxPrice)
            .filter(p -> p != null)
            .max(BigDecimal::compareTo)
            .orElse(BigDecimal.ZERO);
        
        BigDecimal avgPrice = priceGuides.stream()
            .map(pg -> {
                if (pg.getMinPrice() != null && pg.getMaxPrice() != null) {
                    return pg.getMinPrice().add(pg.getMaxPrice()).divide(BigDecimal.valueOf(2), 2, BigDecimal.ROUND_HALF_UP);
                }
                return BigDecimal.ZERO;
            })
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(BigDecimal.valueOf(priceGuides.size()), 2, BigDecimal.ROUND_HALF_UP);
        
        return new BigDecimal[]{minPrice, maxPrice, avgPrice};
    }

    @Override
    public boolean isPriceReasonable(Integer serviceItemId, BigDecimal price) {
        BigDecimal[] stats = getPriceRangeStats(serviceItemId);
        if (stats == null || stats.length < 2) {
            return true;
        }
        BigDecimal minPrice = stats[0];
        BigDecimal maxPrice = stats[1];
        return price.compareTo(minPrice) >= 0 && price.compareTo(maxPrice) <= 0;
    }
}
