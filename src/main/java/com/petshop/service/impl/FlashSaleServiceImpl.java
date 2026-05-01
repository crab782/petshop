package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.entity.FlashSale;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.FlashSaleMapper;
import com.petshop.service.FlashSaleService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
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

    @Override
    @Transactional
    public FlashOrderDTO placeFlashOrder(Integer flashSaleId, Integer userId, Integer quantity) {
        FlashSale flashSale = flashSaleMapper.selectById(flashSaleId);
        if (flashSale == null) {
            throw new BadRequestException("秒杀活动不存在");
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(flashSale.getStartTime())) {
            throw new BadRequestException("秒杀活动尚未开始");
        }
        if (now.isAfter(flashSale.getEndTime())) {
            throw new BadRequestException("秒杀活动已结束");
        }
        if (!"active".equals(flashSale.getStatus())) {
            throw new BadRequestException("秒杀活动未激活");
        }

        int remainingQuantity = flashSale.getTotalQuantity() - flashSale.getSoldQuantity();
        if (remainingQuantity < quantity) {
            throw new BadRequestException("库存不足");
        }

        if (quantity > flashSale.getLimitPerUser()) {
            throw new BadRequestException("购买数量超过限购数量");
        }

        LambdaUpdateWrapper<FlashSale> updateWrapper = new LambdaUpdateWrapper<>();
        updateWrapper.eq(FlashSale::getId, flashSaleId)
                .setSql("sold_quantity = sold_quantity + " + quantity)
                .set(FlashSale::getUpdatedAt, LocalDateTime.now());
        
        int updated = flashSaleMapper.update(null, updateWrapper);
        if (updated == 0) {
            throw new BadRequestException("秒杀下单失败，请重试");
        }

        FlashOrderDTO orderDTO = new FlashOrderDTO();
        orderDTO.setFlashId(flashSaleId);
        orderDTO.setUserId(userId);
        orderDTO.setQuantity(quantity);
        orderDTO.setTotalPrice(flashSale.getFlashPrice().multiply(BigDecimal.valueOf(quantity)));
        orderDTO.setCreatedAt(LocalDateTime.now());
        orderDTO.setStatus("pending");

        return orderDTO;
    }

    @Override
    public List<FlashOrderDTO> getFlashOrders(Integer flashSaleId) {
        return new ArrayList<>();
    }

    @Override
    public Page<FlashOrderDTO> getFlashOrderHistory(Integer userId, Pageable pageable) {
        return new PageImpl<>(new ArrayList<>(), pageable, 0);
    }

    @Override
    public Map<String, Object> getFlashSaleStatistics(Integer flashSaleId) {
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
    public Page<FlashSaleDTO> getFlashSales(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> pageParam = 
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<FlashSale> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(FlashSale::getCreatedAt);
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> result = flashSaleMapper.selectPage(pageParam, wrapper);
        
        List<FlashSaleDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(java.util.stream.Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<FlashSaleDTO> searchFlashSales(Integer merchantId, String keyword, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> pageParam = 
                new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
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
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> result = flashSaleMapper.selectPage(pageParam, wrapper);
        
        List<FlashSaleDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(java.util.stream.Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public FlashSaleDTO getFlashSaleById(Integer id) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        return flashSale != null ? convertToDTO(flashSale) : null;
    }

    @Override
    @Transactional
    public FlashSaleDTO createFlashSale(FlashSaleDTO flashSaleDTO) {
        FlashSale flashSale = convertToEntity(flashSaleDTO);
        flashSale.setSoldQuantity(0);
        flashSale.setStatus("pending");
        flashSale.setCreatedAt(LocalDateTime.now());
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.insert(flashSale);
        return convertToDTO(flashSale);
    }

    @Override
    @Transactional
    public FlashSaleDTO updateFlashSale(FlashSaleDTO flashSaleDTO) {
        FlashSale existing = flashSaleMapper.selectById(flashSaleDTO.getId());
        if (existing == null) {
            throw new BadRequestException("闪购活动不存在");
        }
        updateEntityFromDTO(existing, flashSaleDTO);
        existing.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(existing);
        return convertToDTO(existing);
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
            throw new BadRequestException("闪购活动不存在");
        }
        flashSale.setStatus("active");
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return convertToDTO(flashSale);
    }

    @Override
    @Transactional
    public FlashSaleDTO endFlashSale(Integer id) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        if (flashSale == null) {
            throw new BadRequestException("闪购活动不存在");
        }
        flashSale.setStatus("ended");
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return convertToDTO(flashSale);
    }

    @Override
    public List<FlashSaleDTO> getActiveFlashSaleDTOs() {
        List<FlashSale> flashSales = getActiveFlashSales();
        return flashSales.stream()
                .map(this::convertToDTO)
                .collect(java.util.stream.Collectors.toList());
    }

    private FlashSaleDTO convertToDTO(FlashSale flashSale) {
        FlashSaleDTO dto = new FlashSaleDTO();
        dto.setId(flashSale.getId());
        dto.setActivityName(flashSale.getActivityName());
        dto.setProductId(flashSale.getProductId());
        dto.setMerchantId(flashSale.getMerchantId());
        dto.setFlashPrice(flashSale.getFlashPrice());
        dto.setOriginalPrice(flashSale.getOriginalPrice());
        dto.setTotalQuantity(flashSale.getTotalQuantity());
        dto.setSoldQuantity(flashSale.getSoldQuantity());
        dto.setLimitPerUser(flashSale.getLimitPerUser());
        dto.setStatus(flashSale.getStatus());
        dto.setStartTime(flashSale.getStartTime());
        dto.setEndTime(flashSale.getEndTime());
        dto.setDescription(flashSale.getDescription());
        dto.setCreatedAt(flashSale.getCreatedAt());
        dto.setUpdatedAt(flashSale.getUpdatedAt());
        return dto;
    }

    private FlashSale convertToEntity(FlashSaleDTO dto) {
        FlashSale entity = new FlashSale();
        entity.setId(dto.getId());
        entity.setActivityName(dto.getActivityName());
        entity.setProductId(dto.getProductId());
        entity.setMerchantId(dto.getMerchantId());
        entity.setFlashPrice(dto.getFlashPrice());
        entity.setOriginalPrice(dto.getOriginalPrice());
        entity.setTotalQuantity(dto.getTotalQuantity());
        entity.setLimitPerUser(dto.getLimitPerUser());
        entity.setStartTime(dto.getStartTime());
        entity.setEndTime(dto.getEndTime());
        entity.setDescription(dto.getDescription());
        return entity;
    }

    private void updateEntityFromDTO(FlashSale entity, FlashSaleDTO dto) {
        if (dto.getActivityName() != null) entity.setActivityName(dto.getActivityName());
        if (dto.getProductId() != null) entity.setProductId(dto.getProductId());
        if (dto.getMerchantId() != null) entity.setMerchantId(dto.getMerchantId());
        if (dto.getFlashPrice() != null) entity.setFlashPrice(dto.getFlashPrice());
        if (dto.getOriginalPrice() != null) entity.setOriginalPrice(dto.getOriginalPrice());
        if (dto.getTotalQuantity() != null) entity.setTotalQuantity(dto.getTotalQuantity());
        if (dto.getLimitPerUser() != null) entity.setLimitPerUser(dto.getLimitPerUser());
        if (dto.getStartTime() != null) entity.setStartTime(dto.getStartTime());
        if (dto.getEndTime() != null) entity.setEndTime(dto.getEndTime());
        if (dto.getDescription() != null) entity.setDescription(dto.getDescription());
        if (dto.getStatus() != null) entity.setStatus(dto.getStatus());
    }
}
