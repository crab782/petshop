package com.petshop.service.impl.risk;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.PriceMonitorRequest;
import com.petshop.entity.risk.RiskPriceMonitor;
import com.petshop.mapper.risk.RiskPriceMonitorMapper;
import com.petshop.service.risk.PriceBaselineService;
import com.petshop.service.risk.PriceMonitorService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 价格监控服务实现类
 * 负责价格异常检测、监控记录管理、自动拦截等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class PriceMonitorServiceImpl implements PriceMonitorService {

    private final RiskPriceMonitorMapper priceMonitorMapper;
    private final PriceBaselineService priceBaselineService;

    @Override
    public RiskPriceMonitor getById(Long id) {
        return priceMonitorMapper.selectById(id);
    }

    @Override
    public Page<RiskPriceMonitor> getPage(PriceMonitorRequest request) {
        Page<RiskPriceMonitor> page = new Page<>(request.getPageNum(), request.getPageSize());
        
        LambdaQueryWrapper<RiskPriceMonitor> wrapper = new LambdaQueryWrapper<>();
        
        if (request.getProductId() != null) {
            wrapper.eq(RiskPriceMonitor::getProductId, request.getProductId());
        }
        if (request.getMerchantId() != null) {
            wrapper.eq(RiskPriceMonitor::getMerchantId, request.getMerchantId());
        }
        if (StringUtils.hasText(request.getAbnormalType())) {
            wrapper.eq(RiskPriceMonitor::getAbnormalType, request.getAbnormalType());
        }
        if (StringUtils.hasText(request.getAbnormalLevel())) {
            wrapper.eq(RiskPriceMonitor::getAbnormalLevel, request.getAbnormalLevel());
        }
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(RiskPriceMonitor::getStatus, request.getStatus());
        }
        if (request.getAutoBlocked() != null) {
            wrapper.eq(RiskPriceMonitor::getAutoBlocked, request.getAutoBlocked());
        }
        if (request.getStartTime() != null && request.getEndTime() != null) {
            wrapper.between(RiskPriceMonitor::getCreatedAt, request.getStartTime(), request.getEndTime());
        }
        if (StringUtils.hasText(request.getKeyword())) {
            wrapper.like(RiskPriceMonitor::getProductName, request.getKeyword());
        }
        
        wrapper.orderByDesc(RiskPriceMonitor::getAbnormalLevel)
               .orderByDesc(RiskPriceMonitor::getCreatedAt);
        
        return priceMonitorMapper.selectPage(page, wrapper);
    }

    @Override
    public List<RiskPriceMonitor> getByProductId(Integer productId) {
        return priceMonitorMapper.selectByProductId(productId);
    }

    @Override
    public List<RiskPriceMonitor> getByMerchantId(Integer merchantId) {
        return priceMonitorMapper.selectByMerchantId(merchantId);
    }

    @Override
    public List<RiskPriceMonitor> getPendingRecords() {
        return priceMonitorMapper.selectPendingRecords();
    }

    @Override
    public List<RiskPriceMonitor> getAutoBlockedRecords() {
        return priceMonitorMapper.selectAutoBlockedRecords();
    }

    @Override
    public List<RiskPriceMonitor> getCriticalRecords() {
        return priceMonitorMapper.selectCriticalRecords();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void handleRecord(PriceMonitorRequest.HandleRequest request) {
        RiskPriceMonitor monitor = priceMonitorMapper.selectById(request.getId());
        if (monitor == null) {
            throw new RuntimeException("监控记录不存在，ID: " + request.getId());
        }

        monitor.setHandlerId(getCurrentUserId());
        monitor.setHandleOpinion(request.getHandleOpinion());
        monitor.setHandleResult(request.getHandleResult());
        monitor.setHandledAt(LocalDateTime.now());
        monitor.setStatus("resolved");

        priceMonitorMapper.updateById(monitor);
        log.info("处理价格监控记录成功，ID: {}, 处理结果：{}", request.getId(), request.getHandleResult());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchOperation(PriceMonitorRequest.BatchOperationRequest request) {
        for (Long id : request.getIds()) {
            RiskPriceMonitor monitor = priceMonitorMapper.selectById(id);
            if (monitor != null) {
                switch (request.getOperation()) {
                    case "approve":
                        monitor.setHandleResult("approved");
                        monitor.setStatus("resolved");
                        break;
                    case "ignore":
                        monitor.setHandleResult("ignored");
                        monitor.setStatus("ignored");
                        break;
                    case "resolve":
                        monitor.setStatus("resolved");
                        break;
                    default:
                        log.warn("未知操作类型：{}", request.getOperation());
                }
                
                if (StringUtils.hasText(request.getHandleOpinion())) {
                    monitor.setHandleOpinion(request.getHandleOpinion());
                }
                
                monitor.setHandlerId(getCurrentUserId());
                monitor.setHandledAt(LocalDateTime.now());
                priceMonitorMapper.updateById(monitor);
            }
        }
        
        log.info("批量操作价格监控记录成功，操作类型：{}, 数量：{}", 
                request.getOperation(), request.getIds().size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Map<String, Object> detectPrice(
            Integer productId,
            Integer merchantId,
            String productName,
            BigDecimal price,
            String productType) {
        
        Map<String, Object> result = new HashMap<>();
        result.put("productId", productId);
        result.put("productName", productName);
        result.put("price", price);
        result.put("productType", productType);
        
        BigDecimal baselinePrice = priceBaselineService.getBaselinePrice(productType);
        if (baselinePrice == null) {
            result.put("hasBaseline", false);
            result.put("detected", false);
            return result;
        }
        
        result.put("hasBaseline", true);
        result.put("baselinePrice", baselinePrice);
        
        BigDecimal deviation = calculatePriceDeviation(price, baselinePrice);
        result.put("deviation", deviation);
        
        String abnormalType = null;
        String abnormalLevel = null;
        String triggerRule = null;
        boolean shouldBlock = false;
        String blockReason = null;
        
        if (isFlashSale(price, productType)) {
            abnormalType = "flash_sale";
            abnormalLevel = "critical";
            triggerRule = "PM_002: 1 元秒杀拦截";
            shouldBlock = true;
            blockReason = "检测到 1 元活体秒杀，属于严重异常价格行为";
            log.warn("检测到 1 元秒杀！商品 ID: {}, 商品名称：{}, 商家 ID: {}", 
                    productId, productName, merchantId);
        } else if (isTooLowPrice(price, baselinePrice, new BigDecimal("50"))) {
            abnormalType = "too_low";
            abnormalLevel = deviation.abs().compareTo(new BigDecimal("70")) > 0 ? "critical" : "high";
            triggerRule = "PM_001: 异常低价检测";
            shouldBlock = deviation.abs().compareTo(new BigDecimal("70")) > 0;
            blockReason = "价格低于基准价" + deviation.abs() + "%，可能存在欺诈风险";
        } else if (isTooHighPrice(price, baselinePrice, new BigDecimal("200"))) {
            abnormalType = "price_fraud";
            abnormalLevel = "medium";
            triggerRule = "PM_003: 价格欺诈检测";
            shouldBlock = false;
            blockReason = "价格高于基准价" + deviation + "%，可能存在价格欺诈";
        }
        
        if (abnormalType != null) {
            result.put("detected", true);
            result.put("abnormalType", abnormalType);
            result.put("abnormalLevel", abnormalLevel);
            result.put("triggerRule", triggerRule);
            result.put("shouldBlock", shouldBlock);
            result.put("blockReason", blockReason);
            
            RiskPriceMonitor monitor = createMonitorRecord(
                    productId, merchantId, productName, price,
                    baselinePrice, abnormalType, abnormalLevel, triggerRule);
            
            if (shouldBlock && autoBlock(monitor)) {
                result.put("autoBlocked", true);
                result.put("monitorId", monitor.getId());
            } else {
                result.put("autoBlocked", false);
                result.put("monitorId", monitor.getId());
            }
        } else {
            result.put("detected", false);
        }
        
        return result;
    }

    @Override
    public boolean isTooLowPrice(BigDecimal price, BigDecimal baselinePrice, BigDecimal threshold) {
        if (price == null || baselinePrice == null) {
            return false;
        }
        BigDecimal deviation = baselinePrice.subtract(price)
                .divide(baselinePrice, 4, java.math.RoundingMode.HALF_UP)
                .multiply(new BigDecimal("100"));
        return deviation.compareTo(threshold) > 0;
    }

    @Override
    public boolean isTooHighPrice(BigDecimal price, BigDecimal baselinePrice, BigDecimal threshold) {
        if (price == null || baselinePrice == null) {
            return false;
        }
        BigDecimal deviation = price.subtract(baselinePrice)
                .divide(baselinePrice, 4, java.math.RoundingMode.HALF_UP)
                .multiply(new BigDecimal("100"));
        return deviation.compareTo(threshold) > 0;
    }

    @Override
    public boolean isFlashSale(BigDecimal price, String productType) {
        if (price == null) {
            return false;
        }
        return price.compareTo(BigDecimal.ONE) == 0 && 
               (productType.contains("活体") || productType.contains("宠物"));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean autoBlock(RiskPriceMonitor monitor) {
        if (monitor.getAbnormalLevel() == null || 
            !monitor.getAbnormalLevel().equals("critical")) {
            return false;
        }

        monitor.setAutoBlocked(true);
        monitor.setBlockReason(monitor.getBlockReason() != null ? 
                monitor.getBlockReason() : "自动拦截：异常级别为 critical");
        monitor.setStatus("processing");
        
        priceMonitorMapper.updateById(monitor);
        log.info("自动拦截异常价格成功，监控 ID: {}, 商品 ID: {}, 原因：{}", 
                monitor.getId(), monitor.getProductId(), monitor.getBlockReason());
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public RiskPriceMonitor createMonitorRecord(
            Integer productId,
            Integer merchantId,
            String productName,
            BigDecimal currentPrice,
            BigDecimal baselinePrice,
            String abnormalType,
            String abnormalLevel,
            String triggerRule) {
        
        RiskPriceMonitor monitor = RiskPriceMonitor.builder()
                .productId(productId)
                .merchantId(merchantId)
                .productName(productName)
                .currentPrice(currentPrice)
                .baselinePrice(baselinePrice)
                .priceDeviation(calculatePriceDeviation(currentPrice, baselinePrice))
                .abnormalType(abnormalType)
                .abnormalLevel(abnormalLevel)
                .triggerRule(triggerRule)
                .autoBlocked(false)
                .status("pending")
                .build();

        priceMonitorMapper.insert(monitor);
        log.info("创建价格监控记录成功，ID: {}, 异常类型：{}, 异常级别：{}", 
                monitor.getId(), abnormalType, abnormalLevel);
        
        return monitor;
    }

    @Override
    public List<Map<String, Object>> countByAbnormalLevel() {
        return priceMonitorMapper.countByAbnormalLevel();
    }

    @Override
    public List<Map<String, Object>> countByAbnormalType() {
        return priceMonitorMapper.countByAbnormalType();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return priceMonitorMapper.countByStatus();
    }

    @Override
    public List<Map<String, Object>> countByMerchant(Integer days) {
        return priceMonitorMapper.countByMerchant(days);
    }

    @Override
    public List<RiskPriceMonitor> getTopDeviationRecords(Integer limit) {
        return priceMonitorMapper.selectTopDeviationRecords(limit);
    }

    @Override
    public List<RiskPriceMonitor> getFlashSaleRecords() {
        return priceMonitorMapper.selectFlashSaleRecords();
    }

    @Override
    public List<RiskPriceMonitor> getPriceFraudRecords() {
        return priceMonitorMapper.selectPriceFraudRecords();
    }

    @Override
    public Long countTodayRecords() {
        return priceMonitorMapper.countTodayRecords();
    }

    @Override
    public Long countTodayBlocked() {
        return priceMonitorMapper.countTodayBlocked();
    }

    @Override
    public BigDecimal calculatePriceDeviation(BigDecimal currentPrice, BigDecimal baselinePrice) {
        if (baselinePrice == null || baselinePrice.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        return currentPrice.subtract(baselinePrice)
                .divide(baselinePrice, 2, java.math.RoundingMode.HALF_UP)
                .multiply(new BigDecimal("100"));
    }

    /**
     * 获取当前用户 ID（实际项目中应该从安全上下文中获取）
     */
    private Integer getCurrentUserId() {
        return 1;
    }
}
