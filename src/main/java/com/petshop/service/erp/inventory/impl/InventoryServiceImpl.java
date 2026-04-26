package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.inventory.Inventory;
import com.petshop.entity.erp.inventory.InventoryLedger;
import com.petshop.mapper.erp.inventory.InventoryMapper;
import com.petshop.service.erp.inventory.InventoryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 库存管理 Service 实现类
 */
@Service
public class InventoryServiceImpl extends ServiceImpl<InventoryMapper, Inventory> implements InventoryService {

    @Resource
    private InventoryMapper inventoryMapper;

    @Override
    public ApiResponse<Map<String, Object>> getInventoryPage(Integer merchantId, String inventoryType,
                                                              String keyword, String status,
                                                              Integer pageNum, Integer pageSize) {
        if (pageNum == null || pageNum < 1) {
            pageNum = 1;
        }
        if (pageSize == null || pageSize < 1) {
            pageSize = 10;
        }

        Page<Inventory> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();

        if (merchantId != null) {
            wrapper.eq(Inventory::getMerchantId, merchantId);
        }
        if (inventoryType != null && !inventoryType.isEmpty()) {
            wrapper.eq(Inventory::getInventoryType, inventoryType);
        }
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(Inventory::getName, keyword);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Inventory::getStatus, status);
        }

        wrapper.orderByDesc(Inventory::getUpdatedAt);

        Page<Inventory> resultPage = this.page(page, wrapper);

        Map<String, Object> data = new HashMap<>();
        data.put("list", resultPage.getRecords());
        data.put("total", resultPage.getTotal());
        data.put("pageNum", pageNum);
        data.put("pageSize", pageSize);

        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<Inventory> getInventoryDetail(Integer id) {
        if (id == null) {
            return ApiResponse.error(400, "库存 ID 不能为空");
        }
        Inventory inventory = this.getById(id);
        if (inventory == null) {
            return ApiResponse.error(404, "库存记录不存在");
        }
        return ApiResponse.success(inventory);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> updateQuantity(Integer id, Integer quantity, String reason) {
        if (id == null || quantity == null) {
            return ApiResponse.error(400, "参数不能为空");
        }

        Inventory inventory = this.getById(id);
        if (inventory == null) {
            return ApiResponse.error(404, "库存记录不存在");
        }

        int newQuantity = inventory.getCurrentQuantity() + quantity;
        if (newQuantity < 0) {
            return ApiResponse.error(400, "库存数量不能为负数");
        }

        inventory.setCurrentQuantity(newQuantity);
        
        if (quantity < 0) {
            inventory.setAvailableQuantity(Math.max(0, inventory.getAvailableQuantity() + quantity));
        } else {
            inventory.setAvailableQuantity(inventory.getAvailableQuantity() + quantity);
        }

        inventory.setTotalAmount(inventory.getCostPrice()
                .multiply(BigDecimal.valueOf(newQuantity)));

        this.updateById(inventory);

        return ApiResponse.success("库存更新成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> batchUpdate(Integer merchantId, List<Inventory> inventories) {
        if (inventories == null || inventories.isEmpty()) {
            return ApiResponse.error(400, "库存列表不能为空");
        }

        for (Inventory inventory : inventories) {
            if (inventory.getId() != null) {
                this.updateById(inventory);
            } else {
                inventory.setMerchantId(merchantId);
                this.save(inventory);
            }
        }

        return ApiResponse.success("批量更新成功");
    }

    @Override
    public ApiResponse<List<Inventory>> getLowStockInventory(Integer merchantId, Integer threshold) {
        if (threshold == null) {
            threshold = 10;
        }

        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId)
                .le(Inventory::getCurrentQuantity, threshold)
                .ne(Inventory::getStatus, "expired")
                .orderByAsc(Inventory::getCurrentQuantity);

        List<Inventory> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<Inventory>> getNearExpiryInventory(Integer merchantId, Integer days) {
        if (days == null) {
            days = 30;
        }

        LocalDateTime expiryDate = LocalDateTime.now().plusDays(days);

        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId)
                .le(Inventory::getExpiryDate, expiryDate)
                .gt(Inventory::getExpiryDate, LocalDateTime.now())
                .ne(Inventory::getStatus, "expired")
                .orderByAsc(Inventory::getExpiryDate);

        List<Inventory> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<List<Inventory>> getExpiredInventory(Integer merchantId) {
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId)
                .lt(Inventory::getExpiryDate, LocalDateTime.now());

        List<Inventory> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> getInventoryLedger(Integer merchantId, LocalDateTime startDate,
                                                                LocalDateTime endDate, String type,
                                                                Integer pageNum, Integer pageSize) {
        Map<String, Object> data = new HashMap<>();
        data.put("list", Collections.emptyList());
        data.put("total", 0L);
        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<Map<String, Object>> generateInventoryReport(Integer merchantId,
                                                                     LocalDateTime startDate,
                                                                     LocalDateTime endDate) {
        Map<String, Object> report = new HashMap<>();
        
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId);
        
        if (startDate != null && endDate != null) {
            wrapper.between(Inventory::getCreatedAt, startDate, endDate);
        }
        
        List<Inventory> inventories = this.list(wrapper);
        
        int totalItems = inventories.size();
        int totalQuantity = inventories.stream()
                .mapToInt(inv -> inv.getCurrentQuantity() != null ? inv.getCurrentQuantity() : 0)
                .sum();
        BigDecimal totalAmount = inventories.stream()
                .map(Inventory::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        report.put("totalItems", totalItems);
        report.put("totalQuantity", totalQuantity);
        report.put("totalAmount", totalAmount);
        report.put("inventories", inventories);

        return ApiResponse.success(report);
    }

    @Override
    public ApiResponse<Map<String, Object>> getInventoryTurnoverRate(Integer merchantId,
                                                                      LocalDateTime startDate,
                                                                      LocalDateTime endDate) {
        Map<String, Object> data = new HashMap<>();
        data.put("turnoverRate", 0.0);
        data.put("message", "周转率计算功能待实现");
        return ApiResponse.success(data);
    }

    @Override
    public ApiResponse<Map<String, Object>> getInventoryStructureAnalysis(Integer merchantId) {
        Map<String, Object> analysis = new HashMap<>();
        
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId);
        
        List<Inventory> inventories = this.list(wrapper);
        
        Map<String, Long> typeCount = inventories.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        Inventory::getInventoryType,
                        java.util.stream.Collectors.counting()));
        
        analysis.put("structure", typeCount);
        analysis.put("total", inventories.size());
        
        return ApiResponse.success(analysis);
    }

    @Override
    public ApiResponse<Map<String, Object>> getInventoryAgeAnalysis(Integer merchantId) {
        Map<String, Object> analysis = new HashMap<>();
        analysis.put("ageAnalysis", "库龄分析功能待实现");
        return ApiResponse.success(analysis);
    }

    @Override
    public ApiResponse<List<Inventory>> getSlowMovingInventory(Integer merchantId, Integer days) {
        if (days == null) {
            days = 90;
        }

        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId)
                .le(Inventory::getUpdatedAt, LocalDateTime.now().minusDays(days));

        List<Inventory> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<String> exportInventory(Integer merchantId, String inventoryType) {
        return ApiResponse.success("导出功能待实现，文件路径：/exports/inventory_" + System.currentTimeMillis() + ".xlsx");
    }
}
