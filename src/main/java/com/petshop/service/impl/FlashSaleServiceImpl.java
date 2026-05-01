package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.entity.FlashSale;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.FlashSaleMapper;
import com.petshop.service.FlashSaleService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class FlashSaleServiceImpl implements FlashSaleService {

    @Resource
    private FlashSaleMapper flashSaleMapper;

    @Override
    @Transactional
    public FlashSale createFlashSale(FlashSaleCreateRequest request) {
        if (request.getEndTime().isBefore(request.getStartTime())) {
            throw new BadRequestException("结束时间不能早于开始时间");
        }
        if (request.getFlashPrice().compareTo(request.getOriginalPrice()) > 0) {
            throw new BadRequestException("闪购价格不能高于原价");
        }

        FlashSale flashSale = new FlashSale();
        flashSale.setActivityName(request.getActivityName());
        flashSale.setProductId(request.getProductId());
        flashSale.setMerchantId(request.getMerchantId());
        flashSale.setFlashPrice(request.getFlashPrice());
        flashSale.setOriginalPrice(request.getOriginalPrice());
        flashSale.setTotalQuantity(request.getTotalQuantity());
        flashSale.setSoldQuantity(0);
        flashSale.setLimitPerUser(request.getLimitPerUser() != null ? request.getLimitPerUser() : 1);
        flashSale.setStatus("pending");
        flashSale.setStartTime(request.getStartTime());
        flashSale.setEndTime(request.getEndTime());
        flashSale.setDescription(request.getDescription());
        flashSale.setCreatedAt(LocalDateTime.now());
        flashSale.setUpdatedAt(LocalDateTime.now());

        flashSaleMapper.insert(flashSale);
        return flashSale;
    }

    @Override
    @Transactional
    public FlashSale participateFlashSale(Long flashSaleId, FlashSaleParticipateRequest request) {
        FlashSale flashSale = flashSaleMapper.selectById(flashSaleId);
        if (flashSale == null) {
            throw new BadRequestException("闪购活动不存在");
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(flashSale.getStartTime())) {
            throw new BadRequestException("闪购活动尚未开始");
        }
        if (now.isAfter(flashSale.getEndTime())) {
            throw new BadRequestException("闪购活动已结束");
        }
        if (!"active".equals(flashSale.getStatus())) {
            throw new BadRequestException("闪购活动未激活");
        }

        int remainingQuantity = flashSale.getTotalQuantity() - flashSale.getSoldQuantity();
        if (remainingQuantity < request.getQuantity()) {
            throw new BadRequestException("库存不足");
        }

        if (request.getQuantity() > flashSale.getLimitPerUser()) {
            throw new BadRequestException("购买数量超过限购数量");
        }

        LambdaUpdateWrapper<FlashSale> updateWrapper = new LambdaUpdateWrapper<>();
        updateWrapper.eq(FlashSale::getId, flashSaleId)
                .setSql("sold_quantity = sold_quantity + " + request.getQuantity())
                .set(FlashSale::getUpdatedAt, LocalDateTime.now());
        
        int updated = flashSaleMapper.update(null, updateWrapper);
        if (updated == 0) {
            throw new BadRequestException("参与闪购失败，请重试");
        }

        return flashSaleMapper.selectById(flashSaleId);
    }

    @Override
    public Map<String, Object> getFlashSaleStatistics(Long flashSaleId) {
        FlashSale flashSale = flashSaleMapper.selectById(flashSaleId);
        if (flashSale == null) {
            throw new BadRequestException("闪购活动不存在");
        }

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("flashSaleId", flashSale.getId());
        statistics.put("activityName", flashSale.getActivityName());
        statistics.put("totalQuantity", flashSale.getTotalQuantity());
        statistics.put("soldQuantity", flashSale.getSoldQuantity());
        statistics.put("remainingQuantity", flashSale.getTotalQuantity() - flashSale.getSoldQuantity());
        statistics.put("sellRate", flashSale.getTotalQuantity() > 0 
                ? BigDecimal.valueOf(flashSale.getSoldQuantity())
                        .divide(BigDecimal.valueOf(flashSale.getTotalQuantity()), 4, BigDecimal.ROUND_HALF_UP)
                        .multiply(BigDecimal.valueOf(100))
                : BigDecimal.ZERO);
        statistics.put("totalSales", flashSale.getFlashPrice()
                .multiply(BigDecimal.valueOf(flashSale.getSoldQuantity())));
        statistics.put("status", flashSale.getStatus());
        statistics.put("startTime", flashSale.getStartTime());
        statistics.put("endTime", flashSale.getEndTime());

        return statistics;
    }

    @Override
    public List<FlashSale> getActiveFlashSales() {
        LocalDateTime now = LocalDateTime.now();
        LambdaQueryWrapper<FlashSale> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(FlashSale::getStatus, "active")
                .le(FlashSale::getStartTime, now)
                .ge(FlashSale::getEndTime, now)
                .orderByAsc(FlashSale::getStartTime);
        
        return flashSaleMapper.selectList(queryWrapper);
    }
}
