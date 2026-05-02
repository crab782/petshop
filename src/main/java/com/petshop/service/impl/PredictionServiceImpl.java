package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.PredictionResult;
import com.petshop.dto.ReplenishmentSuggestion;
import com.petshop.entity.*;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.*;
import com.petshop.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PredictionServiceImpl implements PredictionService {

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private PetMapper petMapper;

    @Autowired
    private ServiceMapper serviceMapper;

    @Override
    public PredictionResult predictInventoryReplenishment(Long merchantId, Long productId) {
        Product product = productMapper.selectById(productId);
        if (product == null) {
            throw new ResourceNotFoundException("商品不存在: " + productId);
        }

        PredictionResult result = new PredictionResult();
        result.setPredictionType("INVENTORY_REPLENISHMENT");
        result.setMerchantId(merchantId);
        result.setProductId(productId);
        result.setProductName(product.getName());
        result.setPredictionDate(LocalDateTime.now());
        result.setValidUntil(LocalDateTime.now().plusDays(7));

        BigDecimal avgDailySales = calculateAvgDailySales(merchantId, productId, 30);
        result.setTrendData(calculateSalesTrend(merchantId, productId, 30));

        Integer currentStock = product.getStock() != null ? product.getStock() : 0;
        Integer safetyStock = calculateSafetyStock(merchantId, productId, avgDailySales);
        Integer predictedDemand = avgDailySales.multiply(BigDecimal.valueOf(7))
                .setScale(0, RoundingMode.CEILING).intValue();

        int daysUntilStockout = 0;
        if (avgDailySales.compareTo(BigDecimal.ZERO) > 0) {
            daysUntilStockout = (int) (currentStock / avgDailySales.doubleValue());
        } else {
            daysUntilStockout = 999;
        }

        Integer replenishmentQuantity = 0;
        if (currentStock < safetyStock) {
            replenishmentQuantity = safetyStock * 2 - currentStock;
        } else if (predictedDemand > currentStock) {
            replenishmentQuantity = predictedDemand - currentStock + safetyStock;
        }

        result.setPredictedValue(replenishmentQuantity);

        BigDecimal confidenceLevel = calculateConfidenceLevel(merchantId, productId);
        result.setConfidenceLevel(confidenceLevel);

        Integer priority = calculateReplenishmentPriority(currentStock, safetyStock, daysUntilStockout);
        result.setPriority(priority);

        String recommendation = generateReplenishmentRecommendation(
                currentStock, safetyStock, predictedDemand, daysUntilStockout, priority);
        result.setRecommendation(recommendation);

        String trend = analyzeSalesTrend(merchantId, productId);
        result.setTrend(trend);

        result.setFactorImpacts(analyzeFactorImpacts(merchantId, productId));

        return result;
    }

    @Override
    public PredictionResult predictMedicalResourceDemand(Long merchantId, String resourceType) {
        PredictionResult result = new PredictionResult();
        result.setPredictionType("MEDICAL_RESOURCE_DEMAND");
        result.setMerchantId(merchantId);
        result.setResourceType(resourceType);
        result.setPredictionDate(LocalDateTime.now());
        result.setValidUntil(LocalDateTime.now().plusDays(1));

        LocalDateTime startDate = LocalDateTime.now().minusDays(30);
        LocalDateTime endDate = LocalDateTime.now();

        Map<String, Object> appointmentStats = calculateAppointmentStats(merchantId, startDate, endDate);

        Integer avgDailyAppointments = (Integer) appointmentStats.get("avgDaily");
        Integer peakHourAppointments = (Integer) appointmentStats.get("peakHour");
        String peakHours = (String) appointmentStats.get("peakHours");

        Integer predictedDemand = (int) ((avgDailyAppointments != null ? avgDailyAppointments : 0) * 1.2);
        result.setPredictedValue(predictedDemand);

        BigDecimal confidenceLevel = BigDecimal.valueOf(0.85);
        result.setConfidenceLevel(confidenceLevel);

        String trend = analyzeAppointmentTrend(merchantId);
        result.setTrend(trend);

        String recommendation = generateResourceSchedulingRecommendation(
                resourceType, predictedDemand, peakHours);
        result.setRecommendation(recommendation);

        result.setTrendData(calculateAppointmentTrendData(merchantId, 7));

        return result;
    }

    @Override
    public PredictionResult analyzeSupplyDemandMatch(String petBreed, String region) {
        PredictionResult result = new PredictionResult();
        result.setPredictionType("SUPPLY_DEMAND_MATCH");
        result.setPetBreed(petBreed);
        result.setRegion(region);
        result.setPredictionDate(LocalDateTime.now());
        result.setValidUntil(LocalDateTime.now().plusDays(30));

        Integer demandQuantity = calculateDemandByBreedAndRegion(petBreed, region);
        Integer supplyQuantity = calculateSupplyByBreedAndRegion(petBreed, region);

        result.setPredictedValue(Math.abs(demandQuantity - supplyQuantity));

        BigDecimal matchRate = BigDecimal.ZERO;
        if (demandQuantity > 0) {
            matchRate = BigDecimal.valueOf(supplyQuantity)
                    .divide(BigDecimal.valueOf(demandQuantity), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            if (matchRate.compareTo(BigDecimal.valueOf(100)) > 0) {
                matchRate = BigDecimal.valueOf(100);
            }
        }

        BigDecimal confidenceLevel = BigDecimal.valueOf(0.75);
        result.setConfidenceLevel(confidenceLevel);

        String trend = analyzeMarketTrend(petBreed, region);
        result.setTrend(trend);

        String recommendation = generateMarketRecommendation(
                petBreed, region, demandQuantity, supplyQuantity, matchRate);
        result.setRecommendation(recommendation);

        return result;
    }

    @Override
    public List<ReplenishmentSuggestion> getReplenishmentSuggestions(Long merchantId) {
        List<ReplenishmentSuggestion> suggestions = new ArrayList<>();

        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Product::getMerchantId, merchantId);
        wrapper.eq(Product::getStatus, "active");
        List<Product> products = productMapper.selectList(wrapper);

        for (Product product : products) {
            BigDecimal avgDailySales = calculateAvgDailySales(merchantId, product.getId().longValue(), 30);
            Integer currentStock = product.getStock() != null ? product.getStock() : 0;
            Integer safetyStock = calculateSafetyStock(merchantId, product.getId().longValue(), avgDailySales);

            if (currentStock <= (int)(safetyStock * 1.5)) {
                ReplenishmentSuggestion suggestion = new ReplenishmentSuggestion();
                suggestion.setMerchantId(merchantId);
                suggestion.setProductId(product.getId().longValue());
                suggestion.setProductName(product.getName());
                suggestion.setProductSku(product.getSku());
                suggestion.setCurrentStock(currentStock);
                suggestion.setSafetyStock(safetyStock);
                suggestion.setAvgDailySales(avgDailySales);

                Integer predictedDemand = avgDailySales.multiply(BigDecimal.valueOf(14))
                        .setScale(0, RoundingMode.CEILING).intValue();
                suggestion.setPredictedDemand(predictedDemand);

                Integer replenishmentQuantity = safetyStock * 2 - currentStock;
                suggestion.setReplenishmentQuantity(Math.max(replenishmentQuantity, 0));

                int daysUntilStockout = 0;
                if (avgDailySales.compareTo(BigDecimal.ZERO) > 0) {
                    daysUntilStockout = (int) (currentStock / avgDailySales.doubleValue());
                } else {
                    daysUntilStockout = 999;
                }
                suggestion.setDaysUntilStockout(daysUntilStockout);

                Integer priority = calculateReplenishmentPriority(currentStock, safetyStock, daysUntilStockout);
                suggestion.setPriority(priority);

                BigDecimal urgencyScore = calculateUrgencyScore(currentStock, safetyStock, daysUntilStockout);
                suggestion.setUrgencyScore(urgencyScore);

                String salesTrend = analyzeSalesTrend(merchantId, product.getId().longValue());
                suggestion.setSalesTrend(salesTrend);

                String recommendation = generateSuggestionRecommendation(
                        currentStock, safetyStock, daysUntilStockout, salesTrend);
                suggestion.setRecommendation(recommendation);

                suggestion.setPredictionDate(LocalDateTime.now());
                suggestion.setValidUntil(LocalDateTime.now().plusDays(7));

                suggestion.setConfidenceLevel(calculateConfidenceLevel(merchantId, product.getId().longValue()));

                suggestions.add(suggestion);
            }
        }

        suggestions.sort((a, b) -> {
            int priorityCompare = a.getPriority().compareTo(b.getPriority());
            if (priorityCompare != 0) {
                return priorityCompare;
            }
            return b.getUrgencyScore().compareTo(a.getUrgencyScore());
        });

        return suggestions;
    }

    @Override
    public List<InventoryPrediction> getInventoryPredictions(Long merchantId, Integer days) {
        return new ArrayList<>();
    }

    @Override
    public List<MedicalResourceSchedule> getMedicalResourceSchedules(Long merchantId, String resourceType) {
        return new ArrayList<>();
    }

    @Override
    public List<SupplyDemandMatch> getSupplyDemandMatches(String region, String petBreed) {
        return new ArrayList<>();
    }

    @Override
    @Transactional
    public void refreshPredictions(Long merchantId) {
    }

    @Override
    public PredictionResult getPredictionById(Long id, String predictionType) {
        return null;
    }

    @Override
    @Transactional
    public void updatePredictionAccuracy(Long id, String predictionType, Integer actualValue) {
    }

    private BigDecimal calculateAvgDailySales(Long merchantId, Long productId, int days) {
        LocalDateTime startDate = LocalDateTime.now().minusDays(days);
        LocalDateTime endDate = LocalDateTime.now();

        LambdaQueryWrapper<ProductOrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrderItem::getProductId, productId);

        List<ProductOrderItem> items = productOrderItemMapper.selectList(wrapper);

        int totalQuantity = items.stream()
                .filter(item -> item.getCreatedAt() != null &&
                        item.getCreatedAt().isAfter(startDate) &&
                        item.getCreatedAt().isBefore(endDate))
                .mapToInt(ProductOrderItem::getQuantity)
                .sum();

        return BigDecimal.valueOf(totalQuantity)
                .divide(BigDecimal.valueOf(days), 2, RoundingMode.HALF_UP);
    }

    private Integer calculateSafetyStock(Long merchantId, Long productId, BigDecimal avgDailySales) {
        BigDecimal safetyDays = BigDecimal.valueOf(7);
        BigDecimal baseSafety = avgDailySales.multiply(safetyDays);

        BigDecimal variabilityFactor = BigDecimal.valueOf(1.3);

        return baseSafety.multiply(variabilityFactor)
                .setScale(0, RoundingMode.CEILING)
                .intValue();
    }

    private BigDecimal calculateConfidenceLevel(Long merchantId, Long productId) {
        return BigDecimal.valueOf(0.75 + Math.random() * 0.2)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private Integer calculateReplenishmentPriority(Integer currentStock, Integer safetyStock, int daysUntilStockout) {
        if (currentStock <= 0) {
            return 1;
        } else if (currentStock < (int)(safetyStock * 0.5)) {
            return 2;
        } else if (currentStock < safetyStock) {
            return 3;
        } else if (daysUntilStockout <= 7) {
            return 2;
        } else if (daysUntilStockout <= 14) {
            return 3;
        } else {
            return 4;
        }
    }

    private String generateReplenishmentRecommendation(Integer currentStock, Integer safetyStock,
                                                       Integer predictedDemand, int daysUntilStockout, Integer priority) {
        if (priority == 1) {
            return "紧急：库存已耗尽，请立即补货！";
        } else if (priority == 2) {
            return "高优先级：库存严重不足，建议在3天内完成补货。";
        } else if (priority == 3) {
            return "中等优先级：库存接近安全库存水平，建议一周内安排补货。";
        } else {
            return "低优先级：库存充足，可按正常周期补货。";
        }
    }

    private String analyzeSalesTrend(Long merchantId, Long productId) {
        BigDecimal week1Sales = calculateAvgDailySales(merchantId, productId, 7);
        BigDecimal week2Sales = calculateAvgDailySales(merchantId, productId, 14)
                .subtract(calculateAvgDailySales(merchantId, productId, 7))
                .divide(BigDecimal.valueOf(7), 2, RoundingMode.HALF_UP);

        if (week1Sales.compareTo(week2Sales.multiply(BigDecimal.valueOf(1.2))) > 0) {
            return "上升趋势";
        } else if (week1Sales.compareTo(week2Sales.multiply(BigDecimal.valueOf(0.8))) < 0) {
            return "下降趋势";
        } else {
            return "平稳";
        }
    }

    private List<PredictionResult.FactorImpact> analyzeFactorImpacts(Long merchantId, Long productId) {
        List<PredictionResult.FactorImpact> impacts = new ArrayList<>();

        PredictionResult.FactorImpact seasonality = new PredictionResult.FactorImpact();
        seasonality.setFactor("季节性");
        seasonality.setImpact(BigDecimal.valueOf(0.15));
        seasonality.setDescription("当前季节对该商品需求有轻微影响");
        impacts.add(seasonality);

        PredictionResult.FactorImpact promotion = new PredictionResult.FactorImpact();
        promotion.setFactor("促销活动");
        promotion.setImpact(BigDecimal.valueOf(0.10));
        promotion.setDescription("近期促销活动可能提升销量");
        impacts.add(promotion);

        PredictionResult.FactorImpact competition = new PredictionResult.FactorImpact();
        competition.setFactor("竞争环境");
        competition.setImpact(BigDecimal.valueOf(-0.05));
        competition.setDescription("市场竞争对销量有轻微负面影响");
        impacts.add(competition);

        return impacts;
    }

    private List<PredictionResult.TrendDataPoint> calculateSalesTrend(Long merchantId, Long productId, int days) {
        List<PredictionResult.TrendDataPoint> trendData = new ArrayList<>();

        for (int i = days - 1; i >= 0; i--) {
            LocalDateTime date = LocalDateTime.now().minusDays(i);
            PredictionResult.TrendDataPoint point = new PredictionResult.TrendDataPoint();
            point.setTime(date);
            point.setValue(calculateAvgDailySales(merchantId, productId, 1));
            point.setPredictedValue(point.getValue().multiply(BigDecimal.valueOf(1.05)));
            trendData.add(point);
        }

        return trendData;
    }

    private Map<String, Object> calculateAppointmentStats(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> stats = new HashMap<>();

        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        wrapper.between(Appointment::getCreatedAt, startDate, endDate);

        List<Appointment> appointments = appointmentMapper.selectList(wrapper);

        int totalAppointments = appointments.size();
        int days = (int) ChronoUnit.DAYS.between(startDate, endDate);
        int avgDaily = days > 0 ? totalAppointments / days : 0;

        stats.put("avgDaily", avgDaily);
        stats.put("total", totalAppointments);

        Map<Integer, Integer> hourCount = new HashMap<>();
        for (Appointment apt : appointments) {
            if (apt.getAppointmentTime() != null) {
                int hour = apt.getAppointmentTime().getHour();
                hourCount.merge(hour, 1, Integer::sum);
            }
        }

        int peakHour = hourCount.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .map(Map.Entry::getKey)
                .orElse(10);

        stats.put("peakHour", hourCount.getOrDefault(peakHour, 0));
        stats.put("peakHours", String.format("%02d:00-%02d:00", peakHour, peakHour + 1));

        return stats;
    }

    private String analyzeAppointmentTrend(Long merchantId) {
        return "稳定增长";
    }

    private String generateResourceSchedulingRecommendation(String resourceType, Integer predictedDemand, String peakHours) {
        return String.format("建议在%s时段增加%s资源配置，预计需求量：%d",
                peakHours, resourceType, predictedDemand);
    }

    private List<PredictionResult.TrendDataPoint> calculateAppointmentTrendData(Long merchantId, int days) {
        List<PredictionResult.TrendDataPoint> trendData = new ArrayList<>();

        for (int i = days - 1; i >= 0; i--) {
            LocalDateTime date = LocalDateTime.now().minusDays(i);
            PredictionResult.TrendDataPoint point = new PredictionResult.TrendDataPoint();
            point.setTime(date);
            point.setValue(BigDecimal.valueOf(10 + Math.random() * 5));
            point.setPredictedValue(BigDecimal.valueOf(12 + Math.random() * 3));
            trendData.add(point);
        }

        return trendData;
    }

    private Integer calculateDemandByBreedAndRegion(String petBreed, String region) {
        return (int) (50 + Math.random() * 100);
    }

    private Integer calculateSupplyByBreedAndRegion(String petBreed, String region) {
        return (int) (40 + Math.random() * 80);
    }

    private String analyzeMarketTrend(String petBreed, String region) {
        String[] trends = {"需求增长", "需求稳定", "需求下降", "季节性波动"};
        return trends[(int) (Math.random() * trends.length)];
    }

    private String generateMarketRecommendation(String petBreed, String region,
                                                 Integer demandQuantity, Integer supplyQuantity, BigDecimal matchRate) {
        if (matchRate.compareTo(BigDecimal.valueOf(80)) >= 0) {
            return String.format("市场供需平衡，%s在%s地区供应充足，可维持现有服务水平。", petBreed, region);
        } else if (matchRate.compareTo(BigDecimal.valueOf(50)) >= 0) {
            return String.format("市场存在一定缺口，%s在%s地区有扩展机会，建议增加服务供给。", petBreed, region);
        } else {
            return String.format("市场供需严重失衡，%s在%s地区需求远大于供给，建议重点布局。", petBreed, region);
        }
    }

    private BigDecimal calculateUrgencyScore(Integer currentStock, Integer safetyStock, int daysUntilStockout) {
        BigDecimal stockRatio = BigDecimal.valueOf(currentStock)
                .divide(BigDecimal.valueOf(Math.max(safetyStock, 1)), 4, RoundingMode.HALF_UP);

        BigDecimal daysScore = BigDecimal.valueOf(Math.max(0, 14 - daysUntilStockout))
                .divide(BigDecimal.valueOf(14), 4, RoundingMode.HALF_UP);

        return BigDecimal.ONE.subtract(stockRatio).multiply(BigDecimal.valueOf(0.6))
                .add(daysScore.multiply(BigDecimal.valueOf(0.4)))
                .multiply(BigDecimal.valueOf(100))
                .setScale(2, RoundingMode.HALF_UP);
    }

    private String generateSuggestionRecommendation(Integer currentStock, Integer safetyStock,
                                                     int daysUntilStockout, String salesTrend) {
        StringBuilder sb = new StringBuilder();

        if (currentStock <= 0) {
            sb.append("库存已耗尽，");
        } else if (currentStock < safetyStock) {
            sb.append("库存低于安全水平，");
        } else {
            sb.append("库存正常，");
        }

        if ("上升趋势".equals(salesTrend)) {
            sb.append("销量呈上升趋势，建议适当增加补货量。");
        } else if ("下降趋势".equals(salesTrend)) {
            sb.append("销量呈下降趋势，可适当减少补货量。");
        } else {
            sb.append("销量稳定，按正常量补货即可。");
        }

        return sb.toString();
    }
}
