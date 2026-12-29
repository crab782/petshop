package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.PredictionResult;
import com.petshop.dto.ReplenishmentSuggestion;
import com.petshop.entity.Appointment;
import com.petshop.entity.InventoryPrediction;
import com.petshop.entity.MedicalResourceSchedule;
import com.petshop.entity.Product;
import com.petshop.entity.SupplyDemandMatch;
import com.petshop.entity.prediction.PetSupplyDemand;
import com.petshop.exception.BusinessException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.InventoryPredictionMapper;
import com.petshop.mapper.PredictionMedicalScheduleMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.SupplyDemandMatchMapper;
import com.petshop.mapper.prediction.PetSupplyDemandMapper;
import com.petshop.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class PredictionServiceImpl implements PredictionService {

    private static final int HISTORY_DAYS = 30;
    private static final int FORECAST_DAYS = 7;
    private static final int DEFAULT_LOW_STOCK_THRESHOLD = 10;
    private static final BigDecimal DEFAULT_CONFIDENCE = new BigDecimal("0.85");

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private InventoryPredictionMapper inventoryPredictionMapper;

    @Autowired
    private PredictionMedicalScheduleMapper medicalScheduleMapper;

    @Autowired
    private SupplyDemandMatchMapper supplyDemandMatchMapper;

    @Autowired
    private PetSupplyDemandMapper petSupplyDemandMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Override
    public PredictionResult predictInventoryReplenishment(Long merchantId, Long productId) {
        if (merchantId == null || productId == null) {
            throw new BusinessException("商家ID和商品ID不能为空");
        }
        Product product = productMapper.selectById(productId.intValue());
        if (product == null) {
            throw new ResourceNotFoundException("商品不存在");
        }
        if (product.getMerchantId() == null || product.getMerchantId().longValue() != merchantId.longValue()) {
            throw new BusinessException("商品不属于该商家");
        }
        InventoryPrediction prediction = buildPrediction(merchantId, product);
        // 优先使用已持久化的预测记录 ID
        InventoryPrediction persisted = inventoryPredictionMapper.selectOne(
                new LambdaQueryWrapper<InventoryPrediction>()
                        .eq(InventoryPrediction::getMerchantId, merchantId)
                        .eq(InventoryPrediction::getProductId, productId)
                        .orderByDesc(InventoryPrediction::getId)
                        .last("LIMIT 1"));
        if (persisted != null) {
            prediction.setId(persisted.getId());
        }
        return toInventoryPredictionResult(prediction, product);
    }

    @Override
    public PredictionResult predictMedicalResourceDemand(Long merchantId, String resourceType) {
        if (merchantId == null || resourceType == null || resourceType.isBlank()) {
            throw new BusinessException("商家ID和资源类型不能为空");
        }
        long appointmentCount = appointmentMapper.selectCount(
                new LambdaQueryWrapper<Appointment>()
                        .eq(Appointment::getMerchantId, merchantId.intValue())
                        .ne(Appointment::getStatus, "cancelled"));
        List<MedicalResourceSchedule> schedules = getMedicalResourceSchedules(merchantId, resourceType);
        int predictedDemand;
        int capacity = 0;
        if (!schedules.isEmpty()) {
            predictedDemand = schedules.stream()
                    .mapToInt(s -> s.getPredictedDemand() == null ? 0 : s.getPredictedDemand())
                    .sum();
            capacity = schedules.stream()
                    .mapToInt(s -> s.getTotalCapacity() == null ? 0 : s.getTotalCapacity())
                    .sum();
            if (predictedDemand == 0) {
                predictedDemand = (int) Math.ceil(appointmentCount * 0.3);
            }
        } else {
            // 无调度记录时按历史预约量估算未来 7 天需求
            predictedDemand = (int) Math.ceil(appointmentCount * 0.3);
        }

        PredictionResult result = new PredictionResult();
        result.setPredictionType("MEDICAL_RESOURCE_DEMAND");
        result.setMerchantId(merchantId);
        result.setResourceType(resourceType);
        result.setResourceName(schedules.isEmpty() ? resourceType : schedules.get(0).getResourceName());
        result.setPredictedValue(predictedDemand);
        result.setConfidenceLevel(schedules.isEmpty() ? new BigDecimal("0.70") : DEFAULT_CONFIDENCE);
        result.setAccuracy(new BigDecimal("0.80"));
        result.setTrend(predictedDemand > capacity && capacity > 0 ? "up" : "stable");
        result.setPriority(predictedDemand > capacity ? 1 : 3);
        result.setRecommendation(capacity > 0 && predictedDemand > capacity
                ? "预测需求超过当前容量，建议增加资源排班"
                : "当前资源容量可满足预测需求");
        result.setPredictionDate(LocalDateTime.now());
        result.setValidUntil(LocalDateTime.now().plusDays(FORECAST_DAYS));
        result.setTrendData(buildFlatTrend(predictedDemand));

        List<PredictionResult.FactorImpact> factors = new ArrayList<>();
        factors.add(factor("历史预约量", new BigDecimal(appointmentCount),
                "商家累计有效预约 " + appointmentCount + " 条"));
        factors.add(factor("资源容量", new BigDecimal(capacity),
                capacity > 0 ? "调度记录总容量 " + capacity : "暂无资源调度记录"));
        result.setFactorImpacts(factors);
        return result;
    }

    @Override
    public PredictionResult analyzeSupplyDemandMatch(String petBreed, String region) {
        if (petBreed == null || petBreed.isBlank() || region == null || region.isBlank()) {
            throw new BusinessException("宠物品种和区域不能为空");
        }
        List<SupplyDemandMatch> matches = getSupplyDemandMatches(region, petBreed);
        int demand = 0;
        int supply = 0;
        if (!matches.isEmpty()) {
            demand = matches.stream().mapToInt(m -> m.getDemandQuantity() == null ? 0 : m.getDemandQuantity()).sum();
            supply = matches.stream().mapToInt(m -> m.getSupplyQuantity() == null ? 0 : m.getSupplyQuantity()).sum();
        } else {
            List<PetSupplyDemand> live = petSupplyDemandMapper.selectList(
                    new LambdaQueryWrapper<PetSupplyDemand>()
                            .eq(PetSupplyDemand::getPetBreed, petBreed)
                            .eq(PetSupplyDemand::getRegion, region));
            demand = live.stream().mapToInt(p -> firstNonNull(p.getDemandQuantity(), p.getPredictedDemand())).sum();
            supply = live.stream().mapToInt(p -> firstNonNull(p.getSupplyQuantity(), p.getPredictedSupply())).sum();
        }
        int gap = demand - supply;
        BigDecimal matchRate = demand == 0
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(Math.min(supply, demand) * 100.0 / demand).setScale(2, RoundingMode.HALF_UP);

        PredictionResult result = new PredictionResult();
        result.setPredictionType("SUPPLY_DEMAND_MATCH");
        result.setPetBreed(petBreed);
        result.setRegion(region);
        result.setPredictedValue(gap);
        result.setConfidenceLevel(matches.isEmpty() ? new BigDecimal("0.60") : DEFAULT_CONFIDENCE);
        result.setAccuracy(new BigDecimal("0.75"));
        result.setTrend(gap > 0 ? "up" : (gap < 0 ? "down" : "stable"));
        result.setPriority(gap > 0 ? 1 : 3);
        result.setRecommendation(gap > 0 ? "需求缺口 " + gap + "，建议增加供给"
                : (gap < 0 ? "供给过剩 " + (-gap) + "，建议控制新增供给" : "供需基本平衡"));
        result.setPredictionDate(LocalDateTime.now());
        result.setValidUntil(LocalDateTime.now().plusDays(FORECAST_DAYS));
        result.setTrendData(buildFlatTrend(demand));

        List<PredictionResult.FactorImpact> factors = new ArrayList<>();
        factors.add(factor("需求量", new BigDecimal(demand), "匹配周期内需求量 " + demand));
        factors.add(factor("供给量", new BigDecimal(supply), "匹配周期内供给量 " + supply));
        factors.add(factor("匹配率", matchRate, "供需匹配率 " + matchRate + "%"));
        result.setFactorImpacts(factors);
        return result;
    }

    @Override
    public List<ReplenishmentSuggestion> getReplenishmentSuggestions(Long merchantId) {
        if (merchantId == null) {
            return List.of();
        }
        List<Product> products = productMapper.selectList(
                new LambdaQueryWrapper<Product>().eq(Product::getMerchantId, merchantId.intValue()));
        if (products.isEmpty()) {
            return List.of();
        }
        Map<Long, InventoryPrediction> persisted = inventoryPredictionMapper.selectList(
                        new LambdaQueryWrapper<InventoryPrediction>()
                                .eq(InventoryPrediction::getMerchantId, merchantId)
                                .orderByDesc(InventoryPrediction::getId))
                .stream()
                .collect(Collectors.toMap(InventoryPrediction::getProductId, Function.identity(), (a, b) -> a));
        List<ReplenishmentSuggestion> suggestions = new ArrayList<>();
        for (Product product : products) {
            InventoryPrediction p = buildPrediction(merchantId, product);
            InventoryPrediction saved = persisted.get(product.getId().longValue());
            if (saved != null) {
                p.setId(saved.getId());
            }
            suggestions.add(toSuggestion(p, product));
        }
        suggestions.sort(Comparator.comparing(ReplenishmentSuggestion::getUrgencyScore).reversed());
        return suggestions;
    }

    @Override
    public List<InventoryPrediction> getInventoryPredictions(Long merchantId, Integer days) {
        if (merchantId == null) {
            return List.of();
        }
        int forecastDays = (days == null || days <= 0) ? FORECAST_DAYS : days;
        List<InventoryPrediction> persisted = inventoryPredictionMapper.selectList(
                new LambdaQueryWrapper<InventoryPrediction>()
                        .eq(InventoryPrediction::getMerchantId, merchantId)
                        .orderByAsc(InventoryPrediction::getReplenishmentPriority));
        if (!persisted.isEmpty()) {
            return persisted.stream()
                    .filter(p -> p.getPredictedDays() == null || p.getPredictedDays() <= forecastDays)
                    .collect(Collectors.toList());
        }
        // 尚未刷新预测时按当前商品与历史销量实时计算
        List<Product> products = productMapper.selectList(
                new LambdaQueryWrapper<Product>().eq(Product::getMerchantId, merchantId.intValue()));
        return products.stream()
                .map(product -> {
                    InventoryPrediction p = buildPrediction(merchantId, product);
                    p.setPredictedDays(forecastDays);
                    return p;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<MedicalResourceSchedule> getMedicalResourceSchedules(Long merchantId, String resourceType) {
        LambdaQueryWrapper<MedicalResourceSchedule> query = new LambdaQueryWrapper<MedicalResourceSchedule>()
                .eq(MedicalResourceSchedule::getMerchantId, merchantId);
        if (resourceType != null && !resourceType.isBlank()) {
            query.eq(MedicalResourceSchedule::getResourceType, resourceType);
        }
        return medicalScheduleMapper.selectList(query);
    }

    @Override
    public List<SupplyDemandMatch> getSupplyDemandMatches(String region, String petBreed) {
        LambdaQueryWrapper<SupplyDemandMatch> query = new LambdaQueryWrapper<>();
        if (region != null && !region.isBlank()) {
            query.eq(SupplyDemandMatch::getRegion, region);
        }
        if (petBreed != null && !petBreed.isBlank()) {
            query.eq(SupplyDemandMatch::getPetBreed, petBreed);
        }
        return supplyDemandMatchMapper.selectList(query);
    }

    @Override
    @Transactional
    public void refreshPredictions(Long merchantId) {
        if (merchantId == null) {
            throw new BusinessException("商家ID不能为空");
        }
        List<Product> products = productMapper.selectList(
                new LambdaQueryWrapper<Product>().eq(Product::getMerchantId, merchantId.intValue()));
        inventoryPredictionMapper.delete(
                new LambdaQueryWrapper<InventoryPrediction>().eq(InventoryPrediction::getMerchantId, merchantId));
        LocalDateTime now = LocalDateTime.now();
        for (Product product : products) {
            InventoryPrediction prediction = buildPrediction(merchantId, product);
            prediction.setPredictionDate(now);
            prediction.setValidUntil(now.plusDays(FORECAST_DAYS));
            prediction.setPredictedDays(FORECAST_DAYS);
            prediction.setPredictionStatus(1);
            inventoryPredictionMapper.insert(prediction);
        }
    }

    @Override
    public PredictionResult getPredictionById(Long id, String predictionType) {
        if (id == null || predictionType == null) {
            return null;
        }
        String type = predictionType.trim().toLowerCase();
        if (type.contains("inventory") || type.contains("replenish")) {
            InventoryPrediction prediction = inventoryPredictionMapper.selectById(id);
            if (prediction == null) {
                return null;
            }
            Product product = prediction.getProductId() == null
                    ? null : productMapper.selectById(prediction.getProductId().intValue());
            return toInventoryPredictionResult(prediction, product);
        }
        if (type.contains("medical") || type.contains("resource")) {
            MedicalResourceSchedule schedule = medicalScheduleMapper.selectById(id);
            if (schedule == null) {
                return null;
            }
            return toMedicalResult(schedule);
        }
        if (type.contains("supply") || type.contains("demand")) {
            SupplyDemandMatch match = supplyDemandMatchMapper.selectById(id);
            return match == null ? null : toSupplyDemandResult(match);
        }
        return null;
    }

    @Override
    @Transactional
    public void updatePredictionAccuracy(Long id, String predictionType, Integer actualValue) {
        if (id == null || actualValue == null || predictionType == null) {
            throw new BusinessException("预测ID、类型和实际值不能为空");
        }
        String type = predictionType.trim().toLowerCase();
        if (type.contains("inventory") || type.contains("replenish")) {
            InventoryPrediction prediction = inventoryPredictionMapper.selectById(id);
            if (prediction == null) {
                throw new BusinessException("预测数据不存在");
            }
            int predicted = prediction.getPredictedDemand() == null ? 0 : prediction.getPredictedDemand();
            prediction.setActualDemand(actualValue);
            prediction.setDeviationRate(calcDeviationRate(predicted, actualValue));
            prediction.setPredictionAccuracy(calcAccuracy(predicted, actualValue));
            prediction.setPredictionStatus(2);
            inventoryPredictionMapper.updateById(prediction);
            return;
        }
        if (type.contains("medical") || type.contains("resource")) {
            MedicalResourceSchedule schedule = medicalScheduleMapper.selectById(id);
            if (schedule == null) {
                throw new BusinessException("预测数据不存在");
            }
            schedule.setPredictedDemand(actualValue);
            schedule.setUtilizationRate(calcAccuracy(
                    schedule.getPredictedDemand() == null ? actualValue : schedule.getPredictedDemand(), actualValue));
            medicalScheduleMapper.updateById(schedule);
            return;
        }
        if (type.contains("supply") || type.contains("demand")) {
            SupplyDemandMatch match = supplyDemandMatchMapper.selectById(id);
            if (match == null) {
                throw new BusinessException("预测数据不存在");
            }
            match.setPredictionAccuracy(calcAccuracy(
                    match.getGapQuantity() == null ? actualValue : match.getGapQuantity(), actualValue));
            supplyDemandMatchMapper.updateById(match);
            return;
        }
        throw new BusinessException("不支持的预测类型：" + predictionType);
    }

    // ==================== 内部计算方法 ====================

    private InventoryPrediction buildPrediction(Long merchantId, Product product) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime since = now.minusDays(HISTORY_DAYS);
        int totalSales = firstNonNull(
                inventoryPredictionMapper.sumSalesSince(merchantId, product.getId().longValue(), since), 0);
        int recentSales = firstNonNull(
                inventoryPredictionMapper.sumSalesBetween(merchantId, product.getId().longValue(),
                        now.minusDays(FORECAST_DAYS), now), 0);
        int previousSales = firstNonNull(
                inventoryPredictionMapper.sumSalesBetween(merchantId, product.getId().longValue(),
                        now.minusDays(FORECAST_DAYS * 2), now.minusDays(FORECAST_DAYS)), 0);

        BigDecimal avgDailySales = BigDecimal.valueOf(totalSales)
                .divide(BigDecimal.valueOf(HISTORY_DAYS), 2, RoundingMode.HALF_UP);
        int safetyStock = product.getLowStockThreshold() == null
                ? DEFAULT_LOW_STOCK_THRESHOLD : product.getLowStockThreshold();
        int currentStock = product.getStock() == null ? 0 : product.getStock();
        int predictedDemand = (int) Math.ceil(avgDailySales.doubleValue() * FORECAST_DAYS);
        if (predictedDemand == 0 && totalSales > 0) {
            predictedDemand = 1;
        }
        int replenishmentQuantity = Math.max(predictedDemand + safetyStock - currentStock, 0);

        BigDecimal daysUntilStockout = avgDailySales.compareTo(BigDecimal.ZERO) > 0
                ? BigDecimal.valueOf(currentStock).divide(avgDailySales, 1, RoundingMode.HALF_UP)
                : null;
        int priority;
        if (replenishmentQuantity == 0) {
            priority = 3;
        } else if (daysUntilStockout == null || daysUntilStockout.compareTo(BigDecimal.valueOf(7)) <= 0) {
            priority = 1;
        } else if (daysUntilStockout.compareTo(BigDecimal.valueOf(14)) <= 0) {
            priority = 2;
        } else {
            priority = 3;
        }

        String trend = recentSales > previousSales ? "up" : (recentSales < previousSales ? "down" : "stable");
        BigDecimal confidence = totalSales > 0 ? DEFAULT_CONFIDENCE : new BigDecimal("0.60");

        return new InventoryPrediction()
                .setMerchantId(merchantId)
                .setProductId(product.getId().longValue())
                .setProductName(product.getName())
                .setProductSku(product.getSku())
                .setCurrentStock(currentStock)
                .setSafetyStock(safetyStock)
                .setAvgDailySales(avgDailySales)
                .setSalesTrend(trend)
                .setPredictedDemand(predictedDemand)
                .setPredictedDays(FORECAST_DAYS)
                .setReplenishmentQuantity(replenishmentQuantity)
                .setReplenishmentPriority(priority)
                .setPredictionModel("moving_average_30d")
                .setPredictionAccuracy(trend.equals("stable") ? new BigDecimal("0.85") : new BigDecimal("0.80"))
                .setConfidenceLevel(confidence)
                .setHistoricalDataRange(HISTORY_DAYS)
                .setSeasonalityFactor(BigDecimal.ONE)
                .setPromotionImpact(BigDecimal.ZERO)
                .setPredictionStatus(1)
                .setPredictionDate(now)
                .setValidUntil(now.plusDays(FORECAST_DAYS))
                .setRemark("基于近 " + HISTORY_DAYS + " 天销量与当前库存计算");
    }

    private ReplenishmentSuggestion toSuggestion(InventoryPrediction p, Product product) {
        ReplenishmentSuggestion s = new ReplenishmentSuggestion();
        s.setId(p.getId());
        s.setMerchantId(p.getMerchantId());
        s.setProductId(p.getProductId());
        s.setProductName(p.getProductName());
        s.setProductSku(p.getProductSku());
        s.setCurrentStock(p.getCurrentStock());
        s.setSafetyStock(p.getSafetyStock());
        s.setPredictedDemand(p.getPredictedDemand());
        s.setReplenishmentQuantity(p.getReplenishmentQuantity());
        s.setPriority(p.getReplenishmentPriority());
        s.setAvgDailySales(p.getAvgDailySales());
        s.setSalesTrend(p.getSalesTrend());
        s.setConfidenceLevel(p.getConfidenceLevel());
        s.setPredictionDate(p.getPredictionDate());
        s.setValidUntil(p.getValidUntil());
        s.setLeadTime(3);
        s.setSupplierName("默认供应商");
        if (product.getPrice() != null) {
            s.setEstimatedCost(product.getPrice()
                    .multiply(BigDecimal.valueOf(p.getReplenishmentQuantity()))
                    .setScale(2, RoundingMode.HALF_UP));
            s.setPotentialRevenue(s.getEstimatedCost());
        }
        BigDecimal urgency;
        if (p.getReplenishmentQuantity() == 0) {
            urgency = BigDecimal.ZERO;
        } else if (p.getReplenishmentPriority() != null && p.getReplenishmentPriority() == 1) {
            urgency = new BigDecimal("90.00");
        } else if (p.getReplenishmentPriority() != null && p.getReplenishmentPriority() == 2) {
            urgency = new BigDecimal("60.00");
        } else {
            urgency = new BigDecimal("30.00");
        }
        s.setUrgencyScore(urgency);
        if (p.getAvgDailySales() != null && p.getAvgDailySales().compareTo(BigDecimal.ZERO) > 0) {
            s.setDaysUntilStockout(BigDecimal.valueOf(p.getCurrentStock())
                    .divide(p.getAvgDailySales(), 0, RoundingMode.CEILING).intValue());
        }
        s.setRecommendation(p.getReplenishmentQuantity() > 0
                ? "建议补货 " + p.getReplenishmentQuantity() + " 件（安全库存 " + p.getSafetyStock() + "）"
                : "库存充足，无需补货");
        return s;
    }

    private PredictionResult toInventoryPredictionResult(InventoryPrediction p, Product product) {
        PredictionResult result = new PredictionResult();
        result.setId(p.getId());
        result.setPredictionType("INVENTORY_REPLENISHMENT");
        result.setMerchantId(p.getMerchantId());
        result.setProductId(p.getProductId());
        result.setProductName(p.getProductName());
        result.setPredictedValue(p.getPredictedDemand());
        result.setConfidenceLevel(p.getConfidenceLevel());
        result.setAccuracy(p.getPredictionAccuracy());
        result.setTrend(p.getSalesTrend());
        result.setPriority(p.getReplenishmentPriority());
        result.setPredictionDate(p.getPredictionDate());
        result.setValidUntil(p.getValidUntil());
        result.setRecommendation(p.getReplenishmentQuantity() > 0
                ? "建议补货 " + p.getReplenishmentQuantity() + " 件（安全库存 " + p.getSafetyStock() + "）"
                : "库存充足，无需补货");
        result.setTrendData(buildFlatTrend(p.getPredictedDemand() == null ? 0 : p.getPredictedDemand()));
        List<PredictionResult.FactorImpact> factors = new ArrayList<>();
        factors.add(factor("当前库存", new BigDecimal(p.getCurrentStock() == null ? 0 : p.getCurrentStock()),
                "当前库存 " + p.getCurrentStock()));
        factors.add(factor("日均销量", p.getAvgDailySales() == null ? BigDecimal.ZERO : p.getAvgDailySales(),
                "近 " + HISTORY_DAYS + " 天日均销量"));
        factors.add(factor("安全库存", new BigDecimal(p.getSafetyStock() == null ? 0 : p.getSafetyStock()),
                "安全库存阈值"));
        result.setFactorImpacts(factors);
        return result;
    }

    private PredictionResult toMedicalResult(MedicalResourceSchedule schedule) {
        PredictionResult result = new PredictionResult();
        result.setId(schedule.getId());
        result.setPredictionType("MEDICAL_RESOURCE_DEMAND");
        result.setMerchantId(schedule.getMerchantId());
        result.setResourceType(schedule.getResourceType());
        result.setResourceName(schedule.getResourceName());
        result.setPredictedValue(schedule.getPredictedDemand());
        result.setConfidenceLevel(schedule.getConfidenceScore() == null
                ? new BigDecimal("0.70") : schedule.getConfidenceScore());
        result.setAccuracy(schedule.getUtilizationRate());
        result.setTrend("stable");
        result.setPriority(3);
        result.setRecommendation(schedule.getSchedulingRecommendation());
        result.setPredictionDate(LocalDateTime.now());
        result.setValidUntil(LocalDateTime.now().plusDays(FORECAST_DAYS));
        result.setTrendData(buildFlatTrend(schedule.getPredictedDemand() == null ? 0 : schedule.getPredictedDemand()));
        return result;
    }

    private PredictionResult toSupplyDemandResult(SupplyDemandMatch match) {
        PredictionResult result = new PredictionResult();
        result.setId(match.getId());
        result.setPredictionType("SUPPLY_DEMAND_MATCH");
        result.setPetBreed(match.getPetBreed());
        result.setRegion(match.getRegion());
        result.setPredictedValue(match.getGapQuantity());
        result.setConfidenceLevel(match.getPredictionAccuracy() == null
                ? new BigDecimal("0.70") : match.getPredictionAccuracy());
        result.setAccuracy(match.getMatchRate());
        result.setTrend(match.getDemandTrend());
        result.setPriority(match.getGapQuantity() != null && match.getGapQuantity() > 0 ? 1 : 3);
        result.setRecommendation(match.getRecommendations());
        result.setPredictionDate(LocalDateTime.now());
        result.setValidUntil(LocalDateTime.now().plusDays(FORECAST_DAYS));
        result.setTrendData(buildFlatTrend(match.getDemandQuantity() == null ? 0 : match.getDemandQuantity()));
        return result;
    }

    private List<PredictionResult.TrendDataPoint> buildFlatTrend(int predictedValue) {
        LocalDateTime now = LocalDateTime.now();
        List<PredictionResult.TrendDataPoint> points = new ArrayList<>();
        for (int i = FORECAST_DAYS; i >= 0; i--) {
            PredictionResult.TrendDataPoint point = new PredictionResult.TrendDataPoint();
            point.setTime(now.minusDays(i));
            point.setValue(BigDecimal.valueOf(predictedValue));
            point.setPredictedValue(BigDecimal.valueOf(predictedValue));
            points.add(point);
        }
        return points;
    }

    private PredictionResult.FactorImpact factor(String name, BigDecimal impact, String description) {
        PredictionResult.FactorImpact f = new PredictionResult.FactorImpact();
        f.setFactor(name);
        f.setImpact(impact);
        f.setDescription(description);
        return f;
    }

    private BigDecimal calcDeviationRate(int predicted, int actual) {
        if (predicted <= 0) {
            return actual == 0 ? BigDecimal.ZERO : BigDecimal.ONE;
        }
        return BigDecimal.valueOf(Math.abs(actual - predicted))
                .divide(BigDecimal.valueOf(predicted), 4, RoundingMode.HALF_UP);
    }

    private BigDecimal calcAccuracy(int predicted, int actual) {
        int base = Math.max(Math.max(predicted, actual), 1);
        return BigDecimal.valueOf(100.0 * (1 - Math.abs(actual - predicted) / (double) base))
                .setScale(2, RoundingMode.HALF_UP)
                .max(BigDecimal.ZERO);
    }

    private int firstNonNull(Integer a, Integer b) {
        if (a != null) {
            return a;
        }
        return b == null ? 0 : b;
    }
}
