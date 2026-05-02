package com.petshop.service.erp.inventory.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Product;
import com.petshop.entity.erp.inventory.Inventory;
import com.petshop.entity.erp.inventory.InventoryLedger;
import com.petshop.entity.erp.inventory.InventoryWarning;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.erp.inventory.InventoryLedgerMapper;
import com.petshop.mapper.erp.inventory.InventoryMapper;
import com.petshop.mapper.erp.inventory.InventoryWarningMapper;
import com.petshop.service.erp.inventory.InventoryStatsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 库存统计服务实现类
 * 实现库存周转率、滞销品分析等统计功能
 */
@Slf4j
@Service
public class InventoryStatsServiceImpl implements com.petshop.service.erp.inventory.InventoryStatsService {

    @Autowired
    private InventoryMapper inventoryMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private InventoryLedgerMapper inventoryLedgerMapper;

    @Autowired
    private InventoryWarningMapper inventoryWarningMapper;

    @Override
    public ApiResponse<Map<String, Object>> getTurnoverRate(Integer merchantId, 
                                                             LocalDateTime startDate, 
                                                             LocalDateTime endDate) {
        log.info("Getting turnover rate: merchantId={}, startDate={}, endDate={}", 
                merchantId, startDate, endDate);

        Map<String, Object> result = new HashMap<>();
        
        try {
            if (startDate == null) {
                startDate = LocalDate.now().minusMonths(1).atStartOfDay();
            }
            if (endDate == null) {
                endDate = LocalDateTime.now();
            }

            List<Inventory> inventories = getAllInventories(merchantId);
            
            BigDecimal totalSales = BigDecimal.ZERO;
            BigDecimal totalInventory = BigDecimal.ZERO;
            
            List<Map<String, Object>> productTurnover = new ArrayList<>();
            
            for (Inventory inventory : inventories) {
                Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
                BigDecimal costPrice = inventory.getCostPrice() != null ? inventory.getCostPrice() : BigDecimal.ZERO;
                
                BigDecimal inventoryValue = costPrice.multiply(BigDecimal.valueOf(currentQuantity));
                totalInventory = totalInventory.add(inventoryValue);
                
                LambdaQueryWrapper<InventoryLedger> ledgerWrapper = new LambdaQueryWrapper<>();
                ledgerWrapper.eq(InventoryLedger::getMerchantId, merchantId)
                        .eq(InventoryLedger::getInventoryId, inventory.getId())
                        .eq(InventoryLedger::getChangeType, "sales")
                        .between(InventoryLedger::getCreatedAt, startDate, endDate);
                
                List<InventoryLedger> ledgers = inventoryLedgerMapper.selectList(ledgerWrapper);
                BigDecimal salesQuantity = ledgers.stream()
                        .map(InventoryLedger::getChangeQuantity)
                        .filter(Objects::nonNull)
                        .map(BigDecimal::valueOf)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                BigDecimal salesValue = salesQuantity.multiply(costPrice);
                totalSales = totalSales.add(salesValue);
                
                if (inventoryValue.compareTo(BigDecimal.ZERO) > 0) {
                    BigDecimal turnover = salesValue.divide(inventoryValue, 4, RoundingMode.HALF_UP);
                    
                    Map<String, Object> item = new HashMap<>();
                    item.put("productId", inventory.getBusinessId());
                    item.put("productName", inventory.getName());
                    item.put("inventoryValue", inventoryValue);
                    item.put("salesValue", salesValue);
                    item.put("turnoverRate", turnover);
                    productTurnover.add(item);
                }
            }
            
            BigDecimal avgTurnoverRate = totalInventory.compareTo(BigDecimal.ZERO) > 0 ? 
                    totalSales.divide(totalInventory, 4, RoundingMode.HALF_UP) : BigDecimal.ZERO;
            
            result.put("totalSales", totalSales);
            result.put("totalInventory", totalInventory);
            result.put("avgTurnoverRate", avgTurnoverRate);
            result.put("turnoverDays", avgTurnoverRate.compareTo(BigDecimal.ZERO) > 0 ? 
                    BigDecimal.valueOf(30).divide(avgTurnoverRate, 2, RoundingMode.HALF_UP) : null);
            result.put("productTurnover", productTurnover);
            result.put("startDate", startDate);
            result.put("endDate", endDate);

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get turnover rate: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取库存周转率失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getSlowMovingAnalysis(Integer merchantId, Integer days) {
        log.info("Getting slow moving analysis: merchantId={}, days={}", merchantId, days);

        Map<String, Object> result = new HashMap<>();
        
        try {
            if (days == null) {
                days = 90;
            }

            LocalDateTime thresholdDate = LocalDate.now().minusDays(days).atStartOfDay();
            
            List<Inventory> inventories = getAllInventories(merchantId);
            List<Map<String, Object>> slowMovingProducts = new ArrayList<>();
            
            for (Inventory inventory : inventories) {
                Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
                
                if (currentQuantity <= 0) {
                    continue;
                }
                
                LambdaQueryWrapper<InventoryLedger> ledgerWrapper = new LambdaQueryWrapper<>();
                ledgerWrapper.eq(InventoryLedger::getMerchantId, merchantId)
                        .eq(InventoryLedger::getInventoryId, inventory.getId())
                        .eq(InventoryLedger::getChangeType, "sales")
                        .ge(InventoryLedger::getCreatedAt, thresholdDate);
                
                List<InventoryLedger> ledgers = inventoryLedgerMapper.selectList(ledgerWrapper);
                
                if (ledgers.isEmpty()) {
                    BigDecimal costPrice = inventory.getCostPrice() != null ? inventory.getCostPrice() : BigDecimal.ZERO;
                    BigDecimal inventoryValue = costPrice.multiply(BigDecimal.valueOf(currentQuantity));
                    
                    Map<String, Object> item = new HashMap<>();
                    item.put("productId", inventory.getBusinessId());
                    item.put("productName", inventory.getName());
                    item.put("currentStock", currentQuantity);
                    item.put("inventoryValue", inventoryValue);
                    item.put("lastSaleDate", null);
                    item.put("daysWithoutSale", days);
                    item.put("slowMovingLevel", getSlowMovingLevel(days));
                    
                    slowMovingProducts.add(item);
                }
            }
            
            slowMovingProducts.sort(Comparator.comparing(
                    item -> (BigDecimal) item.get("inventoryValue"), 
                    Comparator.reverseOrder()));
            
            result.put("slowMovingProducts", slowMovingProducts);
            result.put("totalCount", slowMovingProducts.size());
            result.put("thresholdDays", days);
            result.put("totalInventoryValue", slowMovingProducts.stream()
                    .map(item -> (BigDecimal) item.get("inventoryValue"))
                    .reduce(BigDecimal.ZERO, BigDecimal::add));

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get slow moving analysis: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取滞销品分析失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getStructureAnalysis(Integer merchantId) {
        log.info("Getting structure analysis: merchantId={}", merchantId);

        Map<String, Object> result = new HashMap<>();
        
        try {
            List<Inventory> inventories = getAllInventories(merchantId);
            
            Map<String, List<Inventory>> byCategory = inventories.stream()
                    .collect(Collectors.groupingBy(Inventory::getInventoryType));
            
            Map<String, Object> categoryStats = new HashMap<>();
            BigDecimal totalValue = BigDecimal.ZERO;
            
            for (Map.Entry<String, List<Inventory>> entry : byCategory.entrySet()) {
                String category = entry.getKey();
                List<Inventory> items = entry.getValue();
                
                BigDecimal categoryValue = items.stream()
                        .map(inv -> {
                            Integer qty = inv.getCurrentQuantity() != null ? inv.getCurrentQuantity() : 0;
                            BigDecimal price = inv.getCostPrice() != null ? inv.getCostPrice() : BigDecimal.ZERO;
                            return price.multiply(BigDecimal.valueOf(qty));
                        })
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                
                totalValue = totalValue.add(categoryValue);
                
                Map<String, Object> catStat = new HashMap<>();
                catStat.put("count", items.size());
                catStat.put("inventoryValue", categoryValue);
                categoryStats.put(category, catStat);
            }
            
            Map<String, Object> structureData = new HashMap<>();
            for (Map.Entry<String, Object> entry : categoryStats.entrySet()) {
                @SuppressWarnings("unchecked")
                Map<String, Object> catStat = (Map<String, Object>) entry.getValue();
                BigDecimal value = (BigDecimal) catStat.get("inventoryValue");
                BigDecimal percentage = totalValue.compareTo(BigDecimal.ZERO) > 0 ? 
                        value.divide(totalValue, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) : 
                        BigDecimal.ZERO;
                
                Map<String, Object> item = new HashMap<>();
                item.put("category", entry.getKey());
                item.put("count", catStat.get("count"));
                item.put("inventoryValue", value);
                item.put("percentage", percentage);
                structureData.put(entry.getKey(), item);
            }
            
            result.put("totalValue", totalValue);
            result.put("structureData", structureData);
            result.put("categoryCount", byCategory.size());

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get structure analysis: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取库存结构分析失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getAgeAnalysis(Integer merchantId) {
        log.info("Getting age analysis: merchantId={}", merchantId);

        Map<String, Object> result = new HashMap<>();
        
        try {
            List<Inventory> inventories = getAllInventories(merchantId);
            
            Map<String, Integer> ageDistribution = new HashMap<>();
            ageDistribution.put("0-30 天", 0);
            ageDistribution.put("31-60 天", 0);
            ageDistribution.put("61-90 天", 0);
            ageDistribution.put("91-180 天", 0);
            ageDistribution.put("180 天以上", 0);
            
            BigDecimal totalValue = BigDecimal.ZERO;
            Map<String, BigDecimal> valueByAge = new HashMap<>();
            
            for (Inventory inventory : inventories) {
                Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
                BigDecimal costPrice = inventory.getCostPrice() != null ? inventory.getCostPrice() : BigDecimal.ZERO;
                BigDecimal inventoryValue = costPrice.multiply(BigDecimal.valueOf(currentQuantity));
                totalValue = totalValue.add(inventoryValue);
                
                LocalDateTime createdAt = inventory.getCreatedAt();
                if (createdAt == null) {
                    continue;
                }
                
                long days = java.time.Duration.between(createdAt, LocalDateTime.now()).toDays();
                
                String ageGroup;
                if (days <= 30) {
                    ageGroup = "0-30 天";
                } else if (days <= 60) {
                    ageGroup = "31-60 天";
                } else if (days <= 90) {
                    ageGroup = "61-90 天";
                } else if (days <= 180) {
                    ageGroup = "91-180 天";
                } else {
                    ageGroup = "180 天以上";
                }
                
                ageDistribution.put(ageGroup, ageDistribution.get(ageGroup) + currentQuantity);
                valueByAge.put(ageGroup, valueByAge.getOrDefault(ageGroup, BigDecimal.ZERO).add(inventoryValue));
            }
            
            Map<String, Object> ageAnalysis = new HashMap<>();
            for (Map.Entry<String, Integer> entry : ageDistribution.entrySet()) {
                String ageGroup = entry.getKey();
                Integer quantity = entry.getValue();
                BigDecimal value = valueByAge.getOrDefault(ageGroup, BigDecimal.ZERO);
                BigDecimal percentage = totalValue.compareTo(BigDecimal.ZERO) > 0 ? 
                        value.divide(totalValue, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) : 
                        BigDecimal.ZERO;
                
                Map<String, Object> item = new HashMap<>();
                item.put("ageGroup", ageGroup);
                item.put("quantity", quantity);
                item.put("value", value);
                item.put("percentage", percentage);
                ageAnalysis.put(ageGroup, item);
            }
            
            result.put("totalValue", totalValue);
            result.put("ageDistribution", ageAnalysis);
            result.put("totalItems", inventories.size());

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get age analysis: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取库龄分析失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getAbcAnalysis(Integer merchantId) {
        log.info("Getting ABC analysis: merchantId={}", merchantId);

        Map<String, Object> result = new HashMap<>();
        
        try {
            List<Inventory> inventories = getAllInventories(merchantId);
            
            List<Map<String, Object>> productList = new ArrayList<>();
            BigDecimal totalValue = BigDecimal.ZERO;
            
            for (Inventory inventory : inventories) {
                Integer currentQuantity = inventory.getCurrentQuantity() != null ? inventory.getCurrentQuantity() : 0;
                BigDecimal costPrice = inventory.getCostPrice() != null ? inventory.getCostPrice() : BigDecimal.ZERO;
                BigDecimal inventoryValue = costPrice.multiply(BigDecimal.valueOf(currentQuantity));
                
                if (inventoryValue.compareTo(BigDecimal.ZERO) > 0) {
                    Map<String, Object> product = new HashMap<>();
                    product.put("productId", inventory.getBusinessId());
                    product.put("productName", inventory.getName());
                    product.put("inventoryValue", inventoryValue);
                    productList.add(product);
                    totalValue = totalValue.add(inventoryValue);
                }
            }
            
            productList.sort((a, b) -> 
                ((BigDecimal) b.get("inventoryValue")).compareTo((BigDecimal) a.get("inventoryValue")));
            
            BigDecimal cumulativeValue = BigDecimal.ZERO;
            List<Map<String, Object>> abcItems = new ArrayList<>();
            
            for (int i = 0; i < productList.size(); i++) {
                Map<String, Object> product = productList.get(i);
                BigDecimal value = (BigDecimal) product.get("inventoryValue");
                cumulativeValue = cumulativeValue.add(value);
                BigDecimal cumulativePercentage = cumulativeValue.divide(totalValue, 4, RoundingMode.HALF_UP);
                
                String abcClass;
                if (cumulativePercentage.compareTo(BigDecimal.valueOf(0.7)) <= 0) {
                    abcClass = "A";
                } else if (cumulativePercentage.compareTo(BigDecimal.valueOf(0.9)) <= 0) {
                    abcClass = "B";
                } else {
                    abcClass = "C";
                }
                
                product.put("abcClass", abcClass);
                product.put("cumulativePercentage", cumulativePercentage.multiply(BigDecimal.valueOf(100)));
                abcItems.add(product);
            }
            
            Map<String, Long> abcCount = abcItems.stream()
                    .collect(Collectors.groupingBy(
                            item -> (String) item.get("abcClass"), 
                            Collectors.counting()));
            
            Map<String, BigDecimal> abcValue = new HashMap<>();
            for (String abcClass : Arrays.asList("A", "B", "C")) {
                BigDecimal classValue = abcItems.stream()
                        .filter(item -> abcClass.equals(item.get("abcClass")))
                        .map(item -> (BigDecimal) item.get("inventoryValue"))
                        .reduce(BigDecimal.ZERO, BigDecimal::add);
                abcValue.put(abcClass, classValue);
            }
            
            result.put("totalValue", totalValue);
            result.put("abcItems", abcItems);
            result.put("abcCount", abcCount);
            result.put("abcValue", abcValue);

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get ABC analysis: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取 ABC 分析失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getWarningStats(Integer merchantId) {
        log.info("Getting warning stats: merchantId={}", merchantId);

        Map<String, Object> result = new HashMap<>();
        
        try {
            LambdaQueryWrapper<InventoryWarning> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(InventoryWarning::getMerchantId, merchantId);
            
            List<InventoryWarning> warnings = inventoryWarningMapper.selectList(wrapper);
            
            Map<String, Long> byType = warnings.stream()
                    .collect(Collectors.groupingBy(InventoryWarning::getWarningType, Collectors.counting()));
            
            Map<String, Long> byLevel = warnings.stream()
                    .collect(Collectors.groupingBy(InventoryWarning::getWarningLevel, Collectors.counting()));
            
            Map<String, Long> byStatus = warnings.stream()
                    .collect(Collectors.groupingBy(InventoryWarning::getHandleStatus, Collectors.counting()));
            
            result.put("totalWarnings", warnings.size());
            result.put("byType", byType);
            result.put("byLevel", byLevel);
            result.put("byStatus", byStatus);
            result.put("unprocessed", byStatus.getOrDefault("pending", 0L));
            result.put("criticalCount", byLevel.getOrDefault("critical", 0L));

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get warning stats: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取预警统计失败：" + e.getMessage());
        }
    }

    @Override
    public ApiResponse<Map<String, Object>> getSummaryReport(Integer merchantId, 
                                                              LocalDateTime startDate, 
                                                              LocalDateTime endDate) {
        log.info("Getting summary report: merchantId={}, startDate={}, endDate={}", 
                merchantId, startDate, endDate);

        Map<String, Object> result = new HashMap<>();
        
        try {
            List<Inventory> inventories = getAllInventories(merchantId);
            
            int totalSkus = inventories.size();
            BigDecimal totalInventoryValue = inventories.stream()
                    .map(inv -> {
                        Integer qty = inv.getCurrentQuantity() != null ? inv.getCurrentQuantity() : 0;
                        BigDecimal price = inv.getCostPrice() != null ? inv.getCostPrice() : BigDecimal.ZERO;
                        return price.multiply(BigDecimal.valueOf(qty));
                    })
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            long warningCount = inventories.stream()
                    .filter(inv -> "warning".equals(inv.getStatus()) || "shortage".equals(inv.getStatus()))
                    .count();
            
            LambdaQueryWrapper<InventoryLedger> inWrapper = new LambdaQueryWrapper<>();
            inWrapper.eq(InventoryLedger::getMerchantId, merchantId)
                    .eq(InventoryLedger::getChangeType, "in")
                    .between(InventoryLedger::getCreatedAt, startDate, endDate);
            List<InventoryLedger> inLedgers = inventoryLedgerMapper.selectList(inWrapper);
            Integer totalInCount = inLedgers.stream()
                    .map(InventoryLedger::getChangeQuantity)
                    .filter(Objects::nonNull)
                    .reduce(0, Integer::sum);
            
            LambdaQueryWrapper<InventoryLedger> outWrapper = new LambdaQueryWrapper<>();
            outWrapper.eq(InventoryLedger::getMerchantId, merchantId)
                    .eq(InventoryLedger::getChangeType, "sales")
                    .between(InventoryLedger::getCreatedAt, startDate, endDate);
            List<InventoryLedger> outLedgers = inventoryLedgerMapper.selectList(outWrapper);
            Integer totalOutCount = outLedgers.stream()
                    .map(InventoryLedger::getChangeQuantity)
                    .filter(Objects::nonNull)
                    .reduce(0, Integer::sum);
            
            result.put("totalSkus", totalSkus);
            result.put("totalInventoryValue", totalInventoryValue);
            result.put("warningCount", warningCount);
            result.put("totalInCount", totalInCount);
            result.put("totalOutCount", totalOutCount);
            result.put("startDate", startDate);
            result.put("endDate", endDate);

            return ApiResponse.success(result);

        } catch (Exception e) {
            log.error("Failed to get summary report: {}", e.getMessage(), e);
            return ApiResponse.error(500, "获取汇总报表失败：" + e.getMessage());
        }
    }

    private List<Inventory> getAllInventories(Integer merchantId) {
        LambdaQueryWrapper<Inventory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Inventory::getMerchantId, merchantId);
        return inventoryMapper.selectList(wrapper);
    }

    private String getSlowMovingLevel(int days) {
        if (days >= 180) {
            return "严重滞销";
        } else if (days >= 120) {
            return "重度滞销";
        } else if (days >= 90) {
            return "中度滞销";
        } else {
            return "轻度滞销";
        }
    }
}
