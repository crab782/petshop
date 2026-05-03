package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.entity.FlashSale;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.FlashSaleMapper;
import com.petshop.service.FlashSaleService;
import org.springframework.beans.BeanUtils;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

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
        flashSale.setProductId(request.getProductId().longValue());
        flashSale.setMerchantId(request.getMerchantId().longValue());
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

    @Override
    public Page<FlashSaleDTO> getFlashSales(int page, int pageSize) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> mpPage = new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, pageSize);
        LambdaQueryWrapper<FlashSale> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(FlashSale::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> result = flashSaleMapper.selectPage(mpPage, wrapper);
        Page<FlashSaleDTO> dtoPage = new Page<>(result.getCurrent(), result.getSize(), result.getTotal());
        dtoPage.setRecords(result.getRecords().stream().map(this::toDTO).collect(Collectors.toList()));
        return dtoPage;
    }

    @Override
    public Page<FlashSaleDTO> searchFlashSales(Integer merchantId, String keyword, String status, int page, int pageSize) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> mpPage = new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, pageSize);
        LambdaQueryWrapper<FlashSale> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(FlashSale::getMerchantId, merchantId);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(FlashSale::getActivityName, keyword);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(FlashSale::getStatus, status);
        }
        wrapper.orderByDesc(FlashSale::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> result = flashSaleMapper.selectPage(mpPage, wrapper);
        Page<FlashSaleDTO> dtoPage = new Page<>(result.getCurrent(), result.getSize(), result.getTotal());
        dtoPage.setRecords(result.getRecords().stream().map(this::toDTO).collect(Collectors.toList()));
        return dtoPage;
    }

    @Override
    public FlashSaleDTO getFlashSaleById(Integer id) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        return flashSale != null ? toDTO(flashSale) : null;
    }

    @Override
    public FlashSaleDTO updateFlashSale(FlashSaleDTO flashSaleDTO) {
        FlashSale flashSale = flashSaleMapper.selectById(flashSaleDTO.getId());
        if (flashSale == null) {
            throw new BadRequestException("秒杀活动不存在");
        }
        flashSale.setActivityName(flashSaleDTO.getActivityName());
        flashSale.setProductId(flashSaleDTO.getProductId().longValue());
        flashSale.setFlashPrice(flashSaleDTO.getFlashPrice());
        flashSale.setOriginalPrice(flashSaleDTO.getOriginalPrice());
        flashSale.setTotalQuantity(flashSaleDTO.getTotalQuantity());
        flashSale.setStartTime(flashSaleDTO.getStartTime());
        flashSale.setEndTime(flashSaleDTO.getEndTime());
        flashSale.setStatus(flashSaleDTO.getStatus());
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return toDTO(flashSale);
    }

    @Override
    @Transactional
    public void deleteFlashSale(Integer id) {
        flashSaleMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteFlashSales(List<Integer> ids) {
        flashSaleMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public FlashSaleDTO startFlashSale(Integer id) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        if (flashSale == null) {
            throw new BadRequestException("秒杀活动不存在");
        }
        flashSale.setStatus("active");
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return toDTO(flashSale);
    }

    @Override
    @Transactional
    public FlashSaleDTO endFlashSale(Integer id) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        if (flashSale == null) {
            throw new BadRequestException("秒杀活动不存在");
        }
        flashSale.setStatus("ended");
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return toDTO(flashSale);
    }

    @Override
    @Transactional
    public FlashOrderDTO placeFlashOrder(Integer id, Integer userId, Integer quantity) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        if (flashSale == null) {
            throw new BadRequestException("秒杀活动不存在");
        }
        if (!"active".equals(flashSale.getStatus())) {
            throw new BadRequestException("秒杀活动未开始或已结束");
        }
        if (flashSale.getSoldQuantity() + quantity > flashSale.getTotalQuantity()) {
            throw new BadRequestException("库存不足");
        }
        flashSale.setSoldQuantity(flashSale.getSoldQuantity() + quantity);
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        
        FlashOrderDTO order = new FlashOrderDTO();
        order.setFlashSaleId(id);
        order.setUserId(userId);
        order.setQuantity(quantity);
        order.setTotalAmount(flashSale.getFlashPrice().multiply(BigDecimal.valueOf(quantity)));
        order.setCreatedAt(LocalDateTime.now());
        return order;
    }

    @Override
    public List<FlashOrderDTO> getFlashOrders(Integer id) {
        return List.of();
    }

    @Override
    public Page<FlashOrderDTO> getFlashOrderHistory(Integer userId, int page, int pageSize) {
        return new Page<>(page, pageSize);
    }

    public List<FlashSale> listByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<FlashSale> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FlashSale::getMerchantId, merchantId);
        wrapper.orderByDesc(FlashSale::getCreatedAt);
        return flashSaleMapper.selectList(wrapper);
    }

    public List<FlashSaleDTO> getActiveFlashSaleDTOs() {
        return getActiveFlashSales().stream().map(this::toDTO).collect(Collectors.toList());
    }

    private FlashSaleDTO toDTO(FlashSale flashSale) {
        FlashSaleDTO dto = new FlashSaleDTO();
        dto.setId(flashSale.getId().intValue());
        dto.setActivityName(flashSale.getActivityName());
        dto.setMerchantId(flashSale.getMerchantId().intValue());
        dto.setProductId(flashSale.getProductId().intValue());
        dto.setFlashPrice(flashSale.getFlashPrice());
        dto.setOriginalPrice(flashSale.getOriginalPrice());
        dto.setTotalQuantity(flashSale.getTotalQuantity());
        dto.setAvailableQuantity(flashSale.getTotalQuantity() - flashSale.getSoldQuantity());
        dto.setSoldQuantity(flashSale.getSoldQuantity());
        dto.setStartTime(flashSale.getStartTime());
        dto.setEndTime(flashSale.getEndTime());
        dto.setStatus(flashSale.getStatus());
        dto.setCreatedAt(flashSale.getCreatedAt());
        dto.setUpdatedAt(flashSale.getUpdatedAt());
        return dto;
    }

    @Override
    public FlashSaleDTO createFlashSale(FlashSaleDTO request) {
        FlashSale flashSale = new FlashSale();
        flashSale.setActivityName(request.getActivityName());
        flashSale.setProductId(request.getProductId().longValue());
        flashSale.setMerchantId(request.getMerchantId().longValue());
        flashSale.setFlashPrice(request.getFlashPrice());
        flashSale.setOriginalPrice(request.getOriginalPrice());
        flashSale.setTotalQuantity(request.getTotalQuantity());
        flashSale.setSoldQuantity(0);
        flashSale.setStatus(request.getStatus() != null ? request.getStatus() : "pending");
        flashSale.setStartTime(request.getStartTime());
        flashSale.setEndTime(request.getEndTime());
        flashSale.setCreatedAt(LocalDateTime.now());
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.insert(flashSale);
        return toDTO(flashSale);
    }

    @Override
    public Map<String, Object> getFlashSaleStatistics(Integer flashSaleId) {
        return getFlashSaleStatistics(flashSaleId.longValue());
    }

    @Override
    public List<FlashSaleDTO> getActiveFlashSalesDTO() {
        return getActiveFlashSales().stream().map(this::toDTO).collect(Collectors.toList());
    }
}
