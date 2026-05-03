package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Product;
import com.petshop.entity.erp.inventory.Inventory;
import com.petshop.entity.erp.inventory.InventoryWarning;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.erp.inventory.InventoryMapper;
import com.petshop.mapper.erp.inventory.InventoryWarningMapper;
import com.petshop.service.erp.inventory.InventoryWarningEnhancedService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 库存预警服务增强实现类
 * 实现低库存、超储预警、近效期预警等自动预警功能
 */
@Slf4j
@Service
public class InventoryWarningEnhancedServiceImpl implements com.petshop.service.erp.inventory.InventoryWarningEnhancedService {

    @Autowired
    private InventoryWarningMapper inventoryWarningMapper;

    @Autowired
    private InventoryMapper inventoryMapper;

    @Autowired
    private ProductMapper productMapper;

    private static final String WARNING_TYPE_LOW_STOCK = "low_stock";
    private static final String WARNING_TYPE_OVER_STOCK = "over_stock";
    private static final String WARNING_TYPE_NEAR_EXPIRY = "near_expiry";
    private static final String WARNING_TYPE_EXPIRED = "expired";

    private static final String WARNING_LEVEL_LOW = "low";
    private static final String WARNING_LEVEL_MEDIUM = "medium";
    private static final String WARNING_LEVEL_HIGH = "high";
    private static final String WARNING_LEVEL_CRITICAL = "critical";

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> checkAndGenerateWarnings(Integer merchantId) {
        log.info("Starting inventory warning check for merchant: {}", merchantId);

        try {
            int generatedCount = 0;

            List<Inventory> inventories = getAllInventories(merchantId);
            
            for (Inventory inventory : inventories) {
                if (checkLowStock(inventory)) {
                    generatedCount++;
                }
                if (checkOverStock(inventory)) {
                    generatedCount++;
                }
                if (checkNearExpiry(inventory)) {
                    generatedCount++;
                }
                if (checkExpired(inventory)) {
                    generatedCount++;
                }
            }

            log.info("Warning check completed for merchant: {}, generated {} warnings", 
                    merchantId, generatedCount);

            return ApiResponse.success("预警检查完成，共生成 " + generatedCount + " 条预警");

        } catch (Exception e) {
            log.error("Failed to check and generate warnings: {}", e.getMessage(), e);
            return ApiResponse.error(500, "预警检查失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<List<InventoryWarning>> getWarningList(Integer merchantId, String type, 
                                                               String status, String level) {
        LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(InventoryWarning::getMerchantId, merchantId);
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(InventoryWarning::getWarningType, type);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(InventoryWarning::getHandleStatus, status);
        }
        if (level != null && !level.isEmpty()) {
            wrapper.eq(InventoryWarning::getWarningLevel, level);
        }
        
        wrapper.orderByDesc(InventoryWarning::getCreatedAt);
        
        List<InventoryWarning> list = inventoryWarningMapper.selectList(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> getWarningStatistics(Integer merchantId) {
        LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(InventoryWarning::getMerchantId, merchantId);
        }
        
        List<InventoryWarning> warnings = inventoryWarningMapper.selectList(wrapper);
        
        Map<String, Long> typeCount = warnings.stream()
                .collect(Collectors.groupingBy(InventoryWarning::getWarningType, Collectors.counting()));
        
        Map<String, Long> levelCount = warnings.stream()
                .collect(Collectors.groupingBy(InventoryWarning::getWarningLevel, Collectors.counting()));
        
        Map<String, Long> statusCount = warnings.stream()
                .collect(Collectors.groupingBy(InventoryWarning::getHandleStatus, Collectors.counting()));

        long unprocessed = warnings.stream()
                .filter(w -> "pending".equals(w.getHandleStatus()))
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", warnings.size());
        stats.put("byType", typeCount);
        stats.put("byLevel", levelCount);
        stats.put("byStatus", statusCount);
        stats.put("unprocessed", unprocessed);
        stats.put("criticalCount", levelCount.getOrDefault(WARNING_LEVEL_CRITICAL, 0L));
        stats.put("highCount", levelCount.getOrDefault(WARNING_LEVEL_HIGH, 0L));

        return ApiResponse.success(stats);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> processWarning(Integer id, Integer handlerId, 
                                               String handleMeasure, String handleResult) {
        log.info("Processing warning: id={}, handlerId={}", id, handlerId);

        try {
            InventoryWarning warning = inventoryWarningMapper.selectById(id);
            if (warning == null) {
                return ApiResponse.error(404, "预警记录不存在");
            }

            warning.setHandleStatus("resolved");
            warning.setHandlerId(handlerId);
            warning.setHandleTime(LocalDateTime.now());
            warning.setHandleMeasure(handleMeasure);
            warning.setHandleResult(handleResult);
            
            inventoryWarningMapper.updateById(warning);

            log.info("Warning processed successfully: id={}", id);

            return ApiResponse.success("预警处理成功");

        } catch (Exception e) {
            log.error("Failed to process warning: {}", e.getMessage(), e);
            return ApiResponse.error(500, "预警处理失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> batchProcessWarnings(List<Integer> ids, Integer handlerId, 
                                                     String handleStatus) {
        log.info("Batch processing warnings: ids={}, handlerId={}", ids, handlerId);

        try {
            for (Integer id : ids) {
                InventoryWarning warning = inventoryWarningMapper.selectById(id);
                if (warning != null) {
                    warning.setHandleStatus(handleStatus);
                    warning.setHandlerId(handlerId);
                    warning.setHandleTime(LocalDateTime.now());
                    inventoryWarningMapper.updateById(warning);
                }
            }

            log.info("Batch warnings processed successfully: count={}", ids.size());

            return ApiResponse.success("批量处理成功，共处理 " + ids.size() + " 条预警");

        } catch (Exception e) {
            log.error("Failed to batch process warnings: {}", e.getMessage(), e);
            return ApiResponse.error(500, "批量处理失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> setWarningThreshold(Integer merchantId, Integer productId, 
                                                    Integer minStock, Integer maxStock) {
        log.info("Setting warning threshold: merchantId={}, productId={}, minStock={}, maxStock={}", 
                merchantId, productId, minStock, maxStock);

        try {
            LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(InventoryWarning::getMerchantId, merchantId)
                    .eq(InventoryWarning::getBusinessId, productId)
                    .in(InventoryWarning::getWarningType, Arrays.asList(WARNING_TYPE_LOW_STOCK, WARNING_TYPE_OVER_STOCK));
            
            List<InventoryWarning> existing = inventoryWarningMapper.selectList(wrapper);
            
            if (existing.isEmpty()) {
                if (minStock != null) {
                    createWarning(merchantId, productId, WARNING_TYPE_LOW_STOCK, 
                            minStock, BigDecimal.valueOf(minStock), WARNING_LEVEL_MEDIUM, 
                            "库存预警阈值设置：最低库存 " + minStock);
                }
                if (maxStock != null) {
                    createWarning(merchantId, productId, WARNING_TYPE_OVER_STOCK, 
                            maxStock, BigDecimal.valueOf(maxStock), WARNING_LEVEL_MEDIUM, 
                            "库存预警阈值设置：最高库存 " + maxStock);
                }
            } else {
                for (InventoryWarning warning : existing) {
                    if (WARNING_TYPE_LOW_STOCK.equals(warning.getWarningType()) && minStock != null) {
                        warning.setWarningThreshold(minStock);
                        warning.setWarningValue(BigDecimal.valueOf(minStock));
                    } else if (WARNING_TYPE_OVER_STOCK.equals(warning.getWarningType()) && maxStock != null) {
                        warning.setWarningThreshold(maxStock);
                        warning.setWarningValue(BigDecimal.valueOf(maxStock));
                    }
                    inventoryWarningMapper.updateById(warning);
                }
            }

            log.info("Warning threshold set successfully");

            return ApiResponse.success("预警阈值设置成功");

        } catch (Exception e) {
            log.error("Failed to set warning threshold: {}", e.getMessage(), e);
            return ApiResponse.error(500, "预警阈值设置失败：" + e.getMessage());
        }
    }

    @Override
    @Scheduled(cron = "0 0 8 * * ?")
    @Transactional(rollbackFor = Exception.class)
    public void autoCheckWarnings() {
        log.info("Starting scheduled auto warning check");
        
        try {
            List<Integer> merchantIds = getAllMerchantIds();
            
            for (Integer merchantId : merchantIds) {
                checkAndGenerateWarnings(merchantId);
            }
            
            log.info("Scheduled auto warning check completed");
        } catch (Exception e) {
            log.error("Error in scheduled auto warning check: {}", e.getMessage(), e);
        }
    }

    private List<Inventory> getAllInventories(Integer merchantId) {
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId);
        return inventoryMapper.selectList(wrapper);
    }

    private List<Integer> getAllMerchantIds() {
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.select(Inventory::getMerchantId).groupBy(Inventory::getMerchantId);
        List<Inventory> inventories = inventoryMapper.selectList(wrapper);
        return inventories.stream()
                .map(Inventory::getMerchantId)
                .distinct()
                .collect(Collectors.toList());
    }

    private boolean checkLowStock(Inventory inventory) {
        Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
        Integer availableQuantity = inventory.getAvailableQuantity() != null ? inventory.getAvailableQuantity() : 0;
        
        Product product = null;
        if ("product".equals(inventory.getInventoryType()) && inventory.getBusinessId() != null) {
            product = productMapper.selectById(inventory.getBusinessId());
        }
        
        Integer threshold = product != null && product.getLowStockThreshold() != null ? 
                product.getLowStockThreshold() : 10;

        if (availableQuantity <= threshold) {
            String level = availableQuantity <= threshold * 0.3 ? WARNING_LEVEL_CRITICAL :
                          availableQuantity <= threshold * 0.6 ? WARNING_LEVEL_HIGH :
                          availableQuantity <= threshold * 0.8 ? WARNING_LEVEL_MEDIUM : WARNING_LEVEL_LOW;
            
            createWarning(inventory.getMerchantId(), inventory.getBusinessId(), 
                    WARNING_TYPE_LOW_STOCK, availableQuantity, BigDecimal.valueOf(threshold), 
                    level, "低库存预警：当前可用库存 " + availableQuantity + "，低于阈值 " + threshold);
            return true;
        }
        return false;
    }

    private boolean checkOverStock(Inventory inventory) {
        Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
        
        Product product = null;
        if ("product".equals(inventory.getInventoryType()) && inventory.getBusinessId() != null) {
            product = productMapper.selectById(inventory.getBusinessId());
        }
        
        Integer maxStock = product != null && product.getLowStockThreshold() != null ? 
                product.getLowStockThreshold() * 10 : 1000;

        if (currentQuantity >= maxStock) {
            String level = currentQuantity >= maxStock * 1.5 ? WARNING_LEVEL_CRITICAL :
                          currentQuantity >= maxStock * 1.2 ? WARNING_LEVEL_HIGH : WARNING_LEVEL_MEDIUM;
            
            createWarning(inventory.getMerchantId(), inventory.getBusinessId(), 
                    WARNING_TYPE_OVER_STOCK, currentQuantity, BigDecimal.valueOf(maxStock), 
                    level, "超储预警：当前库存 " + currentQuantity + "，超过最高库存 " + maxStock);
            return true;
        }
        return false;
    }

    private boolean checkNearExpiry(Inventory inventory) {
        if (inventory.getExpiryDate() == null) {
            return false;
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expiryDate = inventory.getExpiryDate();
        long daysUntilExpiry = java.time.Duration.between(now, expiryDate).toDays();

        if (daysUntilExpiry <= 30 && daysUntilExpiry > 0) {
            String level = daysUntilExpiry <= 7 ? WARNING_LEVEL_CRITICAL :
                          daysUntilExpiry <= 15 ? WARNING_LEVEL_HIGH : WARNING_LEVEL_MEDIUM;
            
            createWarning(inventory.getMerchantId(), inventory.getBusinessId(), 
                    WARNING_TYPE_NEAR_EXPIRY, (int) daysUntilExpiry, BigDecimal.valueOf(30), 
                    level, "近效期预警：距离过期还有 " + daysUntilExpiry + " 天");
            return true;
        }
        return false;
    }

    private boolean checkExpired(Inventory inventory) {
        if (inventory.getExpiryDate() == null) {
            return false;
        }

        LocalDateTime now = LocalDateTime.now();
        if (inventory.getExpiryDate().isBefore(now)) {
            createWarning(inventory.getMerchantId(), inventory.getBusinessId(), 
                    WARNING_TYPE_EXPIRED, 0, BigDecimal.ZERO, WARNING_LEVEL_CRITICAL, 
                    "已过期预警：商品已过期");
            return true;
        }
        return false;
    }

    private void createWarning(Integer merchantId, Integer businessId, String warningType,
                                Integer warningValue, BigDecimal threshold, String level, 
                                String content) {
        LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(InventoryWarning::getMerchantId, merchantId)
                .eq(InventoryWarning::getBusinessId, businessId)
                .eq(InventoryWarning::getWarningType, warningType)
                .eq(InventoryWarning::getHandleStatus, "pending");
        
        List<InventoryWarning> existing = inventoryWarningMapper.selectList(wrapper);
        
        if (!existing.isEmpty()) {
            for (InventoryWarning warning : existing) {
                warning.setWarningValue(BigDecimal.valueOf(warningValue));
                warning.setWarningThreshold(threshold.intValue());
                warning.setWarningLevel(level);
                warning.setWarningContent(content);
                warning.setUpdatedAt(LocalDateTime.now());
                inventoryWarningMapper.updateById(warning);
            }
            return;
        }

        InventoryWarning warning = new InventoryWarning();
        warning.setWarningNumber(generateWarningNumber());
        warning.setMerchantId(merchantId);
        warning.setInventoryType("product");
        warning.setBusinessId(businessId);
        warning.setWarningType(warningType);
        warning.setWarningLevel(level);
        warning.setWarningValue(BigDecimal.valueOf(warningValue));
        warning.setWarningThreshold(threshold.intValue());
        warning.setWarningContent(content);
        warning.setHandleStatus("pending");
        warning.setIsNotified(false);
        warning.setCreatedAt(LocalDateTime.now());
        warning.setUpdatedAt(LocalDateTime.now());
        
        inventoryWarningMapper.insert(warning);
        log.info("Created warning: type={}, level={}, content={}", warningType, level, content);
    }

    private String generateWarningNumber() {
        return "WARN" + LocalDate.now().toString().replace("-", "") + 
               String.format("%06d", new Random().nextInt(1000000));
    }
}
