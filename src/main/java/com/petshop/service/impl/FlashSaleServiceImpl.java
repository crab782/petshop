package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.entity.FlashOrder;
import com.petshop.entity.FlashSale;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.FlashOrderMapper;
import com.petshop.mapper.FlashSaleMapper;
import com.petshop.service.FlashSaleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class FlashSaleServiceImpl implements FlashSaleService {

    @Autowired
    private FlashSaleMapper flashSaleMapper;

    @Autowired
    private FlashOrderMapper flashOrderMapper;

    @Override
    @Transactional
    public FlashSale createFlashSale(FlashSaleCreateRequest request) {
        if (request == null) {
            throw new BusinessException("秒杀活动信息不能为空");
        }
        FlashSale entity = new FlashSale()
                .setActivityName(request.getActivityName())
                .setProductId(request.getProductId())
                .setMerchantId(request.getMerchantId())
                .setFlashPrice(request.getFlashPrice())
                .setOriginalPrice(request.getOriginalPrice())
                .setTotalQuantity(request.getTotalQuantity())
                .setSoldQuantity(0)
                .setStatus("upcoming")
                .setStartTime(request.getStartTime())
                .setEndTime(request.getEndTime())
                .setDescription(request.getDescription())
                .setCreatedAt(LocalDateTime.now())
                .setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.insert(entity);
        return entity;
    }

    @Override
    @Transactional
    public FlashSaleDTO createFlashSale(FlashSaleDTO request) {
        if (request == null || request.getActivityName() == null || request.getActivityName().isBlank()) {
            throw new BusinessException("活动名称不能为空");
        }
        if (request.getFlashPrice() == null || request.getFlashPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("秒杀价格必须大于0");
        }
        if (request.getTotalQuantity() == null || request.getTotalQuantity() <= 0) {
            throw new BusinessException("总数量必须大于0");
        }
        LocalDateTime now = LocalDateTime.now();
        FlashSale entity = new FlashSale()
                .setActivityName(request.getActivityName())
                .setMerchantId(request.getMerchantId() == null ? null : request.getMerchantId().longValue())
                .setProductId(request.getProductId() == null ? null : request.getProductId().longValue())
                .setFlashPrice(request.getFlashPrice())
                .setOriginalPrice(request.getOriginalPrice())
                .setTotalQuantity(request.getTotalQuantity())
                .setSoldQuantity(0)
                .setStatus("upcoming")
                .setStartTime(request.getStartTime())
                .setEndTime(request.getEndTime())
                .setDescription(null)
                .setCreatedAt(now)
                .setUpdatedAt(now);
        flashSaleMapper.insert(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public FlashSale participateFlashSale(Long flashSaleId, FlashSaleParticipateRequest request) {
        if (request == null) {
            throw new BusinessException("参与秒杀信息不能为空");
        }
        FlashSale sale = requireSale(flashSaleId);
        FlashOrderDTO order = placeFlashOrder(sale.getId().intValue(), request.getUserId().intValue(),
                request.getQuantity());
        return sale;
    }

    @Override
    public Map<String, Object> getFlashSaleStatistics(Long flashSaleId) {
        return getFlashSaleStatistics(flashSaleId == null ? null : flashSaleId.intValue());
    }

    @Override
    public Map<String, Object> getFlashSaleStatistics(Integer flashSaleId) {
        FlashSale sale = requireSale(flashSaleId);
        List<FlashOrder> orders = flashOrderMapper.selectByFlashSaleId(flashSaleId);
        int sold = sale.getSoldQuantity() == null ? 0 : sale.getSoldQuantity();
        int total = sale.getTotalQuantity() == null ? 0 : sale.getTotalQuantity();
        BigDecimal salesAmount = orders.stream()
                .map(o -> o.getTotalAmount() == null ? BigDecimal.ZERO : o.getTotalAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, Object> stats = new HashMap<>();
        stats.put("flashSaleId", flashSaleId);
        stats.put("activityName", sale.getActivityName());
        stats.put("status", sale.getStatus());
        stats.put("totalQuantity", total);
        stats.put("soldQuantity", sold);
        stats.put("remainingQuantity", Math.max(total - sold, 0));
        stats.put("totalOrders", orders.size());
        stats.put("salesAmount", salesAmount);
        stats.put("soldRate", total == 0 ? BigDecimal.ZERO
                : BigDecimal.valueOf(sold * 100.0 / total).setScale(2, RoundingMode.HALF_UP));
        return stats;
    }

    @Override
    public List<FlashSale> getActiveFlashSales() {
        LocalDateTime now = LocalDateTime.now();
        List<FlashSale> sales = flashSaleMapper.selectList(
                new LambdaQueryWrapper<FlashSale>().eq(FlashSale::getStatus, "ongoing"));
        return sales.stream()
                .filter(s -> (s.getStartTime() == null || !s.getStartTime().isAfter(now))
                        && (s.getEndTime() == null || !s.getEndTime().isBefore(now)))
                .collect(Collectors.toList());
    }

    @Override
    public List<FlashSaleDTO> getActiveFlashSalesDTO() {
        return getActiveFlashSales().stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public Page<FlashSaleDTO> getFlashSales(int page, int pageSize) {
        int current = Math.max(page, 1);
        int size = Math.max(pageSize, 1);
        List<FlashSale> all = flashSaleMapper.selectList(
                new LambdaQueryWrapper<FlashSale>().orderByDesc(FlashSale::getCreatedAt).orderByDesc(FlashSale::getId));
        List<FlashSaleDTO> records = all.stream()
                .skip((long) (current - 1) * size)
                .limit(size)
                .map(this::toDTO)
                .collect(Collectors.toList());
        Page<FlashSaleDTO> dtoPage = new Page<>(current, size, all.size());
        dtoPage.setRecords(records);
        return dtoPage;
    }

    @Override
    public Page<FlashSaleDTO> searchFlashSales(Integer merchantId, String keyword, String status, int page, int pageSize) {
        int current = Math.max(page, 1);
        int size = Math.max(pageSize, 1);
        LambdaQueryWrapper<FlashSale> query = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            query.eq(FlashSale::getMerchantId, merchantId.longValue());
        }
        if (keyword != null && !keyword.isBlank()) {
            query.like(FlashSale::getActivityName, keyword);
        }
        if (status != null && !status.isBlank()) {
            query.eq(FlashSale::getStatus, status);
        }
        query.orderByDesc(FlashSale::getCreatedAt).orderByDesc(FlashSale::getId);
        List<FlashSale> all = flashSaleMapper.selectList(query);
        List<FlashSaleDTO> records = all.stream()
                .skip((long) (current - 1) * size)
                .limit(size)
                .map(this::toDTO)
                .collect(Collectors.toList());
        Page<FlashSaleDTO> dtoPage = new Page<>(current, size, all.size());
        dtoPage.setRecords(records);
        return dtoPage;
    }

    @Override
    public FlashSaleDTO getFlashSaleById(Integer id) {
        FlashSale sale = flashSaleMapper.selectById(id == null ? null : id.longValue());
        return sale == null ? null : toDTO(sale);
    }

    @Override
    @Transactional
    public FlashSaleDTO updateFlashSale(FlashSaleDTO dto) {
        if (dto == null || dto.getId() == null) {
            throw new BusinessException("活动ID不能为空");
        }
        FlashSale sale = requireSale(dto.getId());
        if (dto.getActivityName() != null) {
            sale.setActivityName(dto.getActivityName());
        }
        if (dto.getMerchantId() != null) {
            sale.setMerchantId(dto.getMerchantId().longValue());
        }
        if (dto.getProductId() != null) {
            sale.setProductId(dto.getProductId().longValue());
        }
        if (dto.getFlashPrice() != null) {
            sale.setFlashPrice(dto.getFlashPrice());
        }
        if (dto.getOriginalPrice() != null) {
            sale.setOriginalPrice(dto.getOriginalPrice());
        }
        if (dto.getTotalQuantity() != null) {
            sale.setTotalQuantity(dto.getTotalQuantity());
        }
        if (dto.getStartTime() != null) {
            sale.setStartTime(dto.getStartTime());
        }
        if (dto.getEndTime() != null) {
            sale.setEndTime(dto.getEndTime());
        }
        if (dto.getStatus() != null) {
            sale.setStatus(dto.getStatus());
        }
        sale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(sale);
        return toDTO(sale);
    }

    @Override
    @Transactional
    public void deleteFlashSale(Integer id) {
        if (id != null) {
            flashSaleMapper.deleteById(id.longValue());
        }
    }

    @Override
    @Transactional
    public void batchDeleteFlashSales(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }
        flashSaleMapper.deleteBatchIds(ids.stream().map(Integer::longValue).collect(Collectors.toList()));
    }

    @Override
    @Transactional
    public FlashSaleDTO startFlashSale(Integer id) {
        FlashSale sale = requireSale(id);
        sale.setStatus("ongoing");
        if (sale.getStartTime() == null) {
            sale.setStartTime(LocalDateTime.now().minusSeconds(1));
        }
        sale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(sale);
        return toDTO(sale);
    }

    @Override
    @Transactional
    public FlashSaleDTO endFlashSale(Integer id) {
        FlashSale sale = requireSale(id);
        sale.setStatus("ended");
        sale.setEndTime(LocalDateTime.now());
        sale.setUpdatedAt(LocalDateTime.now());
        flashSaleMapper.updateById(sale);
        return toDTO(sale);
    }

    @Override
    @Transactional
    public FlashOrderDTO placeFlashOrder(Integer id, Integer userId, Integer quantity) {
        FlashSale sale = requireSale(id);
        if (!"ongoing".equals(sale.getStatus())) {
            throw new BusinessException("秒杀活动未进行中，无法下单");
        }
        LocalDateTime now = LocalDateTime.now();
        if (sale.getStartTime() != null && now.isBefore(sale.getStartTime())) {
            throw new BusinessException("秒杀活动尚未开始");
        }
        if (sale.getEndTime() != null && now.isAfter(sale.getEndTime())) {
            throw new BusinessException("秒杀活动已结束");
        }
        int qty = quantity == null ? 1 : quantity;
        if (qty <= 0) {
            throw new BusinessException("购买数量必须大于0");
        }
        if (userId == null) {
            throw new BusinessException("用户ID不能为空");
        }
        List<FlashOrder> userOrders = flashOrderMapper.selectByFlashSaleIdAndUserId(id, userId);
        int bought = userOrders.stream().mapToInt(o -> o.getQuantity() == null ? 0 : o.getQuantity()).sum();
        if (sale.getLimitPerUser() != null && sale.getLimitPerUser() > 0
                && bought + qty > sale.getLimitPerUser()) {
            throw new BusinessException("超过每人限购数量");
        }
        int sold = sale.getSoldQuantity() == null ? 0 : sale.getSoldQuantity();
        int total = sale.getTotalQuantity() == null ? 0 : sale.getTotalQuantity();
        if (sold + qty > total) {
            throw new BusinessException("秒杀库存不足");
        }
        BigDecimal price = sale.getFlashPrice() == null ? BigDecimal.ZERO : sale.getFlashPrice();
        FlashOrder order = new FlashOrder();
        order.setFlashSaleId(id);
        order.setUserId(userId);
        order.setOrderType(sale.getProductId() != null ? "PRODUCT" : "SERVICE");
        order.setProductId(sale.getProductId() == null ? null : sale.getProductId().intValue());
        order.setQuantity(qty);
        order.setFlashPrice(price);
        order.setTotalAmount(price.multiply(BigDecimal.valueOf(qty)));
        order.setPaymentStatus("paid");
        order.setPaymentTime(now);
        order.setOrderStatus("completed");
        order.setIsBot(false);
        order.setCreatedAt(now);
        order.setUpdatedAt(now);
        flashOrderMapper.insert(order);

        sale.setSoldQuantity(sold + qty);
        sale.setUpdatedAt(now);
        flashSaleMapper.updateById(sale);
        return toOrderDTO(order, sale);
    }

    @Override
    public List<FlashOrderDTO> getFlashOrders(Integer id) {
        FlashSale sale = flashSaleMapper.selectById(id == null ? null : id.longValue());
        return flashOrderMapper.selectByFlashSaleId(id).stream()
                .map(o -> toOrderDTO(o, sale))
                .collect(Collectors.toList());
    }

    @Override
    public Page<FlashOrderDTO> getFlashOrderHistory(Integer userId, int page, int pageSize) {
        int current = Math.max(page, 1);
        int size = Math.max(pageSize, 1);
        List<FlashOrder> all = userId == null ? List.of() : flashOrderMapper.selectByUserId(userId);
        List<FlashOrderDTO> records = all.stream()
                .skip((long) (current - 1) * size)
                .limit(size)
                .map(o -> toOrderDTO(o, flashSaleMapper.selectById(o.getFlashSaleId() == null ? null : o.getFlashSaleId().longValue())))
                .collect(Collectors.toList());
        Page<FlashOrderDTO> dtoPage = new Page<>(current, size, all.size());
        dtoPage.setRecords(records);
        return dtoPage;
    }

    private FlashSale requireSale(Integer id) {
        if (id == null) {
            throw new BusinessException("秒杀活动ID不能为空");
        }
        FlashSale sale = flashSaleMapper.selectById(id.longValue());
        if (sale == null) {
            throw new BusinessException("秒杀活动不存在");
        }
        return sale;
    }

    private FlashSale requireSale(Long id) {
        if (id == null) {
            throw new BusinessException("秒杀活动ID不能为空");
        }
        FlashSale sale = flashSaleMapper.selectById(id);
        if (sale == null) {
            throw new BusinessException("秒杀活动不存在");
        }
        return sale;
    }

    private FlashSaleDTO toDTO(FlashSale s) {
        FlashSaleDTO dto = new FlashSaleDTO();
        dto.setId(s.getId() == null ? null : s.getId().intValue());
        dto.setActivityName(s.getActivityName());
        dto.setMerchantId(s.getMerchantId() == null ? null : s.getMerchantId().intValue());
        dto.setProductId(s.getProductId() == null ? null : s.getProductId().intValue());
        dto.setFlashPrice(s.getFlashPrice());
        dto.setOriginalPrice(s.getOriginalPrice());
        dto.setTotalQuantity(s.getTotalQuantity());
        int sold = s.getSoldQuantity() == null ? 0 : s.getSoldQuantity();
        dto.setSoldQuantity(sold);
        dto.setAvailableQuantity(Math.max((s.getTotalQuantity() == null ? 0 : s.getTotalQuantity()) - sold, 0));
        dto.setStartTime(s.getStartTime());
        dto.setEndTime(s.getEndTime());
        dto.setStatus(s.getStatus());
        dto.setCreatedAt(s.getCreatedAt());
        dto.setUpdatedAt(s.getUpdatedAt());
        return dto;
    }

    private FlashOrderDTO toOrderDTO(FlashOrder o, FlashSale sale) {
        FlashOrderDTO dto = new FlashOrderDTO();
        dto.setId(o.getId());
        dto.setFlashSaleId(o.getFlashSaleId());
        dto.setUserId(o.getUserId());
        dto.setMerchantId(sale == null || sale.getMerchantId() == null ? null : sale.getMerchantId().intValue());
        dto.setQuantity(o.getQuantity());
        dto.setTotalPrice(o.getTotalAmount());
        dto.setTotalAmount(o.getTotalAmount());
        dto.setStatus(o.getOrderStatus());
        dto.setCreatedAt(o.getCreatedAt());
        dto.setUpdatedAt(o.getUpdatedAt());
        return dto;
    }
}
