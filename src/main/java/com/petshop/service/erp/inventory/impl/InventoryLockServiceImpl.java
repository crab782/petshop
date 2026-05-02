package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Product;
import com.petshop.entity.erp.inventory.Inventory;
import com.petshop.entity.erp.inventory.InventoryLedger;
import com.petshop.entity.erp.inventory.InventoryOutRecord;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.erp.inventory.InventoryLedgerMapper;
import com.petshop.mapper.erp.inventory.InventoryMapper;
import com.petshop.mapper.erp.inventory.InventoryOutRecordMapper;
import com.petshop.service.erp.inventory.InventoryLockService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 库存锁定服务实现类
 * 实现下单锁定、支付扣减等库存锁定机制
 */
@Slf4j
@Service
public class InventoryLockServiceImpl implements com.petshop.service.erp.inventory.InventoryLockService {

    @Autowired
    private InventoryMapper inventoryMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private InventoryLedgerMapper inventoryLedgerMapper;

    @Autowired
    private InventoryOutRecordMapper inventoryOutRecordMapper;

    private static final String LOCK_TYPE_ORDER = "ORDER";
    private static final String LOCK_TYPE_PAYMENT = "PAYMENT";
    private static final String CHANGE_TYPE_SALES = "sales";
    private static final String CHANGE_TYPE_LOCK = "lock";

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Map<String, Object>> lockStock(Integer merchantId, Integer productId, 
                                                       Integer quantity, String orderNo, 
                                                       String lockType) {
        log.info("Locking stock: merchantId={}, productId={}, quantity={}, orderNo={}, lockType={}", 
                merchantId, productId, quantity, orderNo, lockType);

        Map<String, Object> result = new HashMap<>();
        
        try {
            Product product = productMapper.selectById(productId);
            if (product == null) {
                return ApiResponse.error(404, "商品不存在");
            }

            if (product.getStock() == null || product.getStock() < quantity) {
                return ApiResponse.error(400, "库存不足，当前库存：" + product.getStock());
            }

            Inventory inventory = getOrCreateInventory(merchantId, productId, product);
            
            Integer lockedQuantity = inventory.getLockedQuantity() != null ? inventory.getLockedQuantity() : 0;
            Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
            Integer availableQuantity = inventory.getAvailableQuantity() != null ? inventory.getAvailableQuantity() : 0;

            if (availableQuantity < quantity) {
                return ApiResponse.error(400, "可用库存不足，当前可用：" + availableQuantity);
            }

            inventory.setLockedQuantity(lockedQuantity + quantity);
            inventory.setAvailableQuantity(availableQuantity - quantity);
            inventoryMapper.updateById(inventory);

            recordInventoryLedger(merchantId, inventory, LOCK_TYPE_ORDER, 
                    quantity, currentQuantity, availableQuantity - quantity, 
                    orderNo, lockType);

            result.put("success", true);
            result.put("productId", productId);
            result.put("lockedQuantity", quantity);
            result.put("availableStock", availableQuantity - quantity);
            result.put("message", "库存锁定成功");

            log.info("Stock locked successfully: productId={}, lockedQuantity={}, availableStock={}", 
                    productId, quantity, availableQuantity - quantity);

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to lock stock: {}", e.getMessage(), e);
            return ApiResponse.error(500, "库存锁定失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Map<String, Object>> deductStock(Integer merchantId, Integer productId, 
                                                         Integer quantity, String orderNo, 
                                                         String lockType) {
        log.info("Deducting stock: merchantId={}, productId={}, quantity={}, orderNo={}, lockType={}", 
                merchantId, productId, quantity, orderNo, lockType);

        Map<String, Object> result = new HashMap<>();
        
        try {
            Product product = productMapper.selectById(productId);
            if (product == null) {
                return ApiResponse.error(404, "商品不存在");
            }

            Inventory inventory = getOrCreateInventory(merchantId, productId, product);
            
            Integer lockedQuantity = inventory.getLockedQuantity() != null ? inventory.getLockedQuantity() : 0;
            Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;

            if (lockedQuantity < quantity) {
                log.warn("Locked quantity insufficient, deducting from current stock directly");
            }

            Integer newLockedQuantity = lockedQuantity - quantity;
            Integer newCurrentQuantity = currentQuantity - quantity;
            
            if (newLockedQuantity < 0) {
                newCurrentQuantity = currentQuantity + newLockedQuantity;
                newLockedQuantity = 0;
            }

            inventory.setLockedQuantity(newLockedQuantity);
            inventory.setCurrentQuantity(newCurrentQuantity);
            inventory.setAvailableQuantity(newCurrentQuantity - newLockedQuantity);
            
            if (product.getStock() != null) {
                product.setStock(product.getStock() - quantity);
                productMapper.updateById(product);
            }
            
            inventoryMapper.updateById(inventory);

            recordInventoryOut(merchantId, productId, quantity, orderNo, CHANGE_TYPE_SALES);
            
            recordInventoryLedger(merchantId, inventory, CHANGE_TYPE_SALES, 
                    -quantity, currentQuantity, newCurrentQuantity, 
                    orderNo, lockType);

            result.put("success", true);
            result.put("productId", productId);
            result.put("deductedQuantity", quantity);
            result.put("currentStock", newCurrentQuantity);
            result.put("message", "库存扣减成功");

            log.info("Stock deducted successfully: productId={}, deductedQuantity={}, currentStock={}", 
                    productId, quantity, newCurrentQuantity);

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to deduct stock: {}", e.getMessage(), e);
            return ApiResponse.error(500, "库存扣减失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Map<String, Object>> releaseLockedStock(Integer merchantId, Integer productId, 
                                                                Integer quantity, String orderNo, 
                                                                String reason) {
        log.info("Releasing locked stock: merchantId={}, productId={}, quantity={}, orderNo={}, reason={}", 
                merchantId, productId, quantity, orderNo, reason);

        Map<String, Object> result = new HashMap<>();
        
        try {
            Product product = productMapper.selectById(productId);
            if (product == null) {
                return ApiResponse.error(404, "商品不存在");
            }

            Inventory inventory = getOrCreateInventory(merchantId, productId, product);
            
            Integer lockedQuantity = inventory.getLockedQuantity() != null ? inventory.getLockedQuantity() : 0;
            Integer availableQuantity = inventory.getAvailableQuantity() != null ? inventory.getAvailableQuantity() : 0;

            if (lockedQuantity < quantity) {
                log.warn("Locked quantity less than requested release: locked={}, requested={}", 
                        lockedQuantity, quantity);
                quantity = lockedQuantity;
            }

            Integer newLockedQuantity = lockedQuantity - quantity;
            Integer newAvailableQuantity = availableQuantity + quantity;

            inventory.setLockedQuantity(newLockedQuantity);
            inventory.setAvailableQuantity(newAvailableQuantity);
            inventoryMapper.updateById(inventory);

            recordInventoryLedger(merchantId, inventory, "release", 
                    quantity, availableQuantity, newAvailableQuantity, 
                    orderNo, reason);

            result.put("success", true);
            result.put("productId", productId);
            result.put("releasedQuantity", quantity);
            result.put("availableStock", newAvailableQuantity);
            result.put("message", "锁定库存释放成功");

            log.info("Locked stock released successfully: productId={}, releasedQuantity={}, availableStock={}", 
                    productId, quantity, newAvailableQuantity);

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to release locked stock: {}", e.getMessage(), e);
            return ApiResponse.error(500, "锁定库存释放失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getStockStatus(Integer merchantId, Integer productId) {
        log.info("Getting stock status: merchantId={}, productId={}", merchantId, productId);

        Map<String, Object> result = new HashMap<>();
        
        try {
            Product product = productMapper.selectById(productId);
            if (product == null) {
                return ApiResponse.error(404, "商品不存在");
            }

            Inventory inventory = getOrCreateInventory(merchantId, productId, product);
            
            Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
            Integer lockedQuantity = inventory.getLockedQuantity() != null ? inventory.getLockedQuantity() : 0;
            Integer availableQuantity = inventory.getAvailableQuantity() != null ? inventory.getAvailableQuantity() : 0;
            Integer lowStockThreshold = product.getLowStockThreshold() != null ? product.getLowStockThreshold() : 10;

            result.put("productId", productId);
            result.put("productName", product.getName());
            result.put("currentStock", currentQuantity);
            result.put("lockedStock", lockedQuantity);
            result.put("availableStock", availableQuantity);
            result.put("lowStockThreshold", lowStockThreshold);
            result.put("isLowStock", availableQuantity <= lowStockThreshold);
            result.put("stockStatus", calculateStockStatus(availableQuantity, lowStockThreshold));

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get stock status: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取库存状态失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<String> batchLockStock(Integer merchantId, List<Map<String, Integer>> items, 
                                               String orderNo, String lockType) {
        log.info("Batch locking stock: merchantId={}, itemsCount={}, orderNo={}", 
                merchantId, items.size(), orderNo);

        try {
            for (Map<String, Integer> item : items) {
                Integer productId = item.get("productId");
                Integer quantity = item.get("quantity");
                
                if (productId == null || quantity == null) {
                    return ApiResponse.error(400, "商品 ID 和数量不能为空");
                }

                ApiResponse<Map<String, Object>> response = lockStock(merchantId, productId, quantity, orderNo, lockType);
                if (!response.isSuccess()) {
                    return ApiResponse.error(400, "商品 " + productId + " 库存锁定失败：" + response.getMessage());
                }
            }

            return ApiResponse.success("批量锁定库存成功，共锁定 " + items.size() + " 个商品");

        } catch (Exception e) {
            log.error("Failed to batch lock stock: {}", e.getMessage(), e);
            return ApiResponse.error(500, "批量锁定库存失败：" + e.getMessage());
        }
    }

    private Inventory getOrCreateInventory(Integer merchantId, Integer productId, Product product) {
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId)
                .eq(Inventory::getInventoryType, "product")
                .eq(Inventory::getBusinessId, productId);
        
        Inventory inventory = inventoryMapper.selectOne(wrapper);
        
        if (inventory == null) {
            inventory = new Inventory();
            inventory.setMerchantId(merchantId);
            inventory.setInventoryType("product");
            inventory.setBusinessId(productId);
            inventory.setName(product.getName());
            inventory.setCurrentQuantity(product.getStock() != null ? product.getStock() : 0);
            inventory.setAvailableQuantity(product.getStock() != null ? product.getStock() : 0);
            inventory.setLockedQuantity(0);
            inventory.setCostPrice(product.getPrice());
            inventory.setStatus("normal");
            inventoryMapper.insert(inventory);
            log.info("Created new inventory record: productId={}, initialStock={}", 
                    productId, inventory.getCurrentQuantity());
        } else {
            inventory.setCurrentQuantity(product.getStock() != null ? product.getStock() : 0);
            inventory.setAvailableQuantity(
                (product.getStock() != null ? product.getStock() : 0) - 
                (inventory.getLockedQuantity() != null ? inventory.getLockedQuantity() : 0)
            );
        }
        
        return inventory;
    }

    private void recordInventoryLedger(Integer merchantId, Inventory inventory, String changeType,
                                        Integer changeQuantity, Integer beforeBalance, 
                                        Integer afterBalance, String sourceNo, String remark) {
        InventoryLedger ledger = new InventoryLedger();
        ledger.setMerchantId(merchantId);
        ledger.setInventoryId(inventory.getId());
        ledger.setBusinessId(inventory.getBusinessId());
        ledger.setInventoryType(inventory.getInventoryType());
        ledger.setChangeType(changeType);
        ledger.setChangeQuantity(changeQuantity);
        ledger.setBeforeQuantity(beforeBalance);
        ledger.setAfterQuantity(afterBalance);
        ledger.setRelatedDocNumber(sourceNo);
        ledger.setRemark(remark);
        ledger.setCreatedAt(LocalDateTime.now());
        inventoryLedgerMapper.insert(ledger);
    }

    private void recordInventoryOut(Integer merchantId, Integer productId, Integer quantity, 
                                     String outNo, String outType) {
        InventoryOutRecord outRecord = new InventoryOutRecord();
        outRecord.setOutNumber(outNo);
        outRecord.setMerchantId(merchantId);
        outRecord.setBusinessId(productId);
        outRecord.setOutType(outType);
        outRecord.setOutQuantity(quantity);
        outRecord.setOutTime(LocalDateTime.now());
        outRecord.setStatus("completed");
        outRecord.setCreatedAt(LocalDateTime.now());
        inventoryOutRecordMapper.insert(outRecord);
    }

    private String calculateStockStatus(Integer availableQuantity, Integer threshold) {
        if (availableQuantity <= 0) {
            return "out_of_stock";
        } else if (availableQuantity <= threshold * 0.5) {
            return "critical_low";
        } else if (availableQuantity <= threshold) {
            return "low";
        } else if (availableQuantity <= threshold * 3) {
            return "normal";
        } else {
            return "sufficient";
        }
    }
}
