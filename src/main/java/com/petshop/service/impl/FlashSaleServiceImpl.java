package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.entity.*;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.*;
import com.petshop.service.FlashSaleService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FlashSaleServiceImpl implements FlashSaleService {

    @Resource
    private FlashSaleMapper flashSaleMapper;
    @Resource
    private FlashOrderMapper flashOrderMapper;
    @Resource
    private ProductMapper productMapper;
    @Resource
    private PetServiceMapper petServiceMapper;
    @Resource
    private MerchantMapper merchantMapper;
    @Resource
    private UserMapper userMapper;

    @Override
    public FlashSaleDTO getFlashSaleById(Integer id) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        if (flashSale == null) throw new BadRequestException("秒杀活动不存在");
        return convertToDTO(flashSale);
    }

    @Override
    public List<FlashSaleDTO> getAllFlashSales() {
        return flashSaleMapper.selectList(
            new LambdaQueryWrapper<FlashSale>().orderByDesc(FlashSale::getCreatedAt)
        ).stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public Page<FlashSaleDTO> getFlashSales(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<FlashSale> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(FlashSale::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> result = 
            flashSaleMapper.selectPage(page, wrapper);
        
        List<FlashSaleDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<FlashSaleDTO> searchFlashSales(Integer merchantId, String keyword, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<FlashSale> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) wrapper.eq(FlashSale::getMerchantId, merchantId);
        if (status != null && !status.isEmpty()) wrapper.eq(FlashSale::getStatus, status);
        wrapper.orderByDesc(FlashSale::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashSale> result = 
            flashSaleMapper.selectPage(page, wrapper);
        
        List<FlashSaleDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public FlashSaleDTO createFlashSale(FlashSaleDTO flashSaleDTO) {
        FlashSale flashSale = new FlashSale();
        flashSale.setMerchantId(flashSaleDTO.getMerchantId());
        flashSale.setProductId(flashSaleDTO.getProductId());
        flashSale.setServiceId(flashSaleDTO.getServiceId());
        flashSale.setFlashPrice(flashSaleDTO.getFlashPrice());
        flashSale.setOriginalPrice(flashSaleDTO.getOriginalPrice());
        flashSale.setTotalQuantity(flashSaleDTO.getTotalQuantity());
        flashSale.setAvailableQuantity(flashSaleDTO.getTotalQuantity());
        flashSale.setStartTime(flashSaleDTO.getStartTime());
        flashSale.setEndTime(flashSaleDTO.getEndTime());
        flashSale.setStatus(flashSaleDTO.getStatus() != null ? flashSaleDTO.getStatus() : "active");
        flashSale.setCreatedAt(LocalDateTime.now());
        flashSaleMapper.insert(flashSale);
        return getFlashSaleById(flashSale.getId());
    }

    @Override
    @Transactional
    public FlashSaleDTO updateFlashSale(FlashSaleDTO flashSaleDTO) {
        FlashSale flashSale = flashSaleMapper.selectById(flashSaleDTO.getId());
        if (flashSale == null) throw new BadRequestException("秒杀活动不存在");
        
        flashSale.setFlashPrice(flashSaleDTO.getFlashPrice());
        flashSale.setOriginalPrice(flashSaleDTO.getOriginalPrice());
        flashSale.setTotalQuantity(flashSaleDTO.getTotalQuantity());
        flashSale.setAvailableQuantity(flashSaleDTO.getAvailableQuantity());
        flashSale.setStartTime(flashSaleDTO.getStartTime());
        flashSale.setEndTime(flashSaleDTO.getEndTime());
        flashSale.setStatus(flashSaleDTO.getStatus());
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return getFlashSaleById(flashSale.getId());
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
        if (flashSale == null) throw new BadRequestException("秒杀活动不存在");
        flashSale.setStatus("active");
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return getFlashSaleById(id);
    }

    @Override
    @Transactional
    public FlashSaleDTO endFlashSale(Integer id) {
        FlashSale flashSale = flashSaleMapper.selectById(id);
        if (flashSale == null) throw new BadRequestException("秒杀活动不存在");
        flashSale.setStatus("ended");
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);
        return getFlashSaleById(id);
    }

    @Override
    @Transactional
    public FlashOrderDTO placeFlashOrder(Integer flashId, Integer userId, Integer quantity) {
        FlashSale flashSale = flashSaleMapper.selectById(flashId);
        if (flashSale == null) throw new BadRequestException("秒杀活动不存在");
        if (!"active".equals(flashSale.getStatus())) throw new BadRequestException("秒杀活动已结束");
        if (flashSale.getAvailableQuantity() < quantity) throw new BadRequestException("库存不足");

        FlashOrder flashOrder = new FlashOrder();
        flashOrder.setFlashId(flashId);
        flashOrder.setUserId(userId);
        flashOrder.setMerchantId(flashSale.getMerchantId());
        flashOrder.setOrderNo("FO" + System.currentTimeMillis());
        flashOrder.setQuantity(quantity);
        flashOrder.setTotalPrice(flashSale.getFlashPrice().multiply(new BigDecimal(quantity)));
        flashOrder.setStatus("pending");
        flashOrder.setCreatedAt(LocalDateTime.now());
        flashOrderMapper.insert(flashOrder);

        flashSale.setAvailableQuantity(flashSale.getAvailableQuantity() - quantity);
        flashSale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(flashSale);

        return convertOrderToDTO(flashOrder);
    }

    @Override
    public List<FlashOrderDTO> getFlashOrders(Integer flashId) {
        return flashOrderMapper.selectList(
            new LambdaQueryWrapper<FlashOrder>()
                .eq(FlashOrder::getFlashId, flashId)
                .orderByDesc(FlashOrder::getCreatedAt)
        ).stream().map(this::convertOrderToDTO).collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getFlashSaleStatistics(Integer flashId) {
        FlashSale flashSale = flashSaleMapper.selectById(flashId);
        if (flashSale == null) throw new BadRequestException("秒杀活动不存在");

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("flashSale", getFlashSaleById(flashId));
        statistics.put("totalQuantity", flashSale.getTotalQuantity());
        statistics.put("availableQuantity", flashSale.getAvailableQuantity());
        statistics.put("soldQuantity", flashSale.getTotalQuantity() - flashSale.getAvailableQuantity());
        
        long totalOrders = flashOrderMapper.selectCount(
            new LambdaQueryWrapper<FlashOrder>().eq(FlashOrder::getFlashId, flashId)
        );
        statistics.put("totalOrders", totalOrders);
        
        return statistics;
    }

    @Override
    public Page<FlashOrderDTO> getFlashOrderHistory(Integer userId, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashOrder> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<FlashOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FlashOrder::getUserId, userId);
        wrapper.orderByDesc(FlashOrder::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<FlashOrder> result = 
            flashOrderMapper.selectPage(page, wrapper);
        
        List<FlashOrderDTO> dtoList = result.getRecords().stream()
                .map(this::convertOrderToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public List<FlashSaleDTO> getActiveFlashSales() {
        LocalDateTime now = LocalDateTime.now();
        return flashSaleMapper.selectList(
            new LambdaQueryWrapper<FlashSale>()
                .eq(FlashSale::getStatus, "active")
                .le(FlashSale::getStartTime, now)
                .ge(FlashSale::getEndTime, now)
                .orderByDesc(FlashSale::getCreatedAt)
        ).stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private FlashSaleDTO convertToDTO(FlashSale flashSale) {
        FlashSaleDTO dto = new FlashSaleDTO();
        dto.setId(flashSale.getId());
        dto.setMerchantId(flashSale.getMerchantId());
        dto.setProductId(flashSale.getProductId());
        dto.setServiceId(flashSale.getServiceId());
        dto.setFlashPrice(flashSale.getFlashPrice());
        dto.setOriginalPrice(flashSale.getOriginalPrice());
        dto.setTotalQuantity(flashSale.getTotalQuantity());
        dto.setAvailableQuantity(flashSale.getAvailableQuantity());
        dto.setSoldQuantity(flashSale.getTotalQuantity() - flashSale.getAvailableQuantity());
        dto.setStartTime(flashSale.getStartTime());
        dto.setEndTime(flashSale.getEndTime());
        dto.setStatus(flashSale.getStatus());
        dto.setCreatedAt(flashSale.getCreatedAt());
        dto.setUpdatedAt(flashSale.getUpdatedAt());

        if (flashSale.getProductId() != null) {
            Product product = productMapper.selectById(flashSale.getProductId());
            if (product != null) dto.setProductName(product.getName());
        }
        if (flashSale.getServiceId() != null) {
            PetService service = petServiceMapper.selectById(flashSale.getServiceId());
            if (service != null) dto.setServiceName(service.getName());
        }
        if (flashSale.getMerchantId() != null) {
            Merchant merchant = merchantMapper.selectById(flashSale.getMerchantId());
            if (merchant != null) dto.setMerchantName(merchant.getName());
        }
        return dto;
    }

    private FlashOrderDTO convertOrderToDTO(FlashOrder order) {
        FlashOrderDTO dto = new FlashOrderDTO();
        dto.setId(order.getId());
        dto.setFlashId(order.getFlashId());
        dto.setUserId(order.getUserId());
        dto.setMerchantId(order.getMerchantId());
        dto.setOrderNo(order.getOrderNo());
        dto.setQuantity(order.getQuantity());
        dto.setTotalPrice(order.getTotalPrice());
        dto.setStatus(order.getStatus());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());

        if (order.getUserId() != null) {
            User user = userMapper.selectById(order.getUserId());
            if (user != null) dto.setUsername(user.getUsername());
        }
        return dto;
    }
}
