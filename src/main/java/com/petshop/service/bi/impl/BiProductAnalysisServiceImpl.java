package com.petshop.service.bi.impl;

import com.petshop.mapper.bi.BiProductAnalysisMapper;
import com.petshop.service.bi.BiProductAnalysisService;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BiProductAnalysisServiceImpl implements BiProductAnalysisService {
    
    private final BiProductAnalysisMapper biProductAnalysisMapper;
    
    public BiProductAnalysisServiceImpl(BiProductAnalysisMapper biProductAnalysisMapper) {
        this.biProductAnalysisMapper = biProductAnalysisMapper;
    }
    
    @Override
    @Cacheable(value = "bi:product:sales", key = "#productId + '-' + #startDate + '-' + #endDate + '-' + #period", unless = "#result == null")
    public Map<String, Object> getSalesTrendAnalysis(Long productId, String startDate, String endDate, String period) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> trendData = biProductAnalysisMapper.getSalesTrendAnalysis(productId, startDate, endDate, period);
        
        result.put("productId", productId);
        result.put("trendData", trendData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("dimension", period != null ? period : "day");
        result.put("totalSales", calculateTotalSales(trendData));
        result.put("averageSales", calculateAverageSales(trendData));
        result.put("trend", analyzeTrend(trendData));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:product:inventory", key = "#startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getInventoryTurnoverAnalysis(String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> turnoverData = biProductAnalysisMapper.getInventoryTurnoverAnalysis(startDate, endDate);
        
        result.put("turnoverData", turnoverData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("turnoverRate", turnoverData != null ? turnoverData.get("turnoverRate") : 0);
        result.put("turnoverDays", turnoverData != null ? turnoverData.get("turnoverDays") : 0);
        result.put("inventoryValue", turnoverData != null ? turnoverData.get("inventoryValue") : 0);
        result.put("salesValue", turnoverData != null ? turnoverData.get("salesValue") : 0);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:product:profit", key = "#productId + '-' + #startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getProfitAnalysis(Long productId, String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> profitData = biProductAnalysisMapper.getProfitAnalysis(productId, startDate, endDate);
        
        result.put("productId", productId);
        result.put("profitData", profitData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("totalRevenue", profitData != null ? profitData.get("totalRevenue") : 0);
        result.put("totalCost", profitData != null ? profitData.get("totalCost") : 0);
        result.put("grossProfit", profitData != null ? profitData.get("grossProfit") : 0);
        result.put("profitMargin", profitData != null ? profitData.get("profitMargin") : 0);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:product:abc", key = "#category", unless = "#result == null")
    public Map<String, Object> getAbcClassification(String category) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> classification = biProductAnalysisMapper.getAbcClassification(category);
        
        result.put("classification", classification);
        result.put("category", category);
        result.put("classA", filterByClass(classification, "A"));
        result.put("classB", filterByClass(classification, "B"));
        result.put("classC", filterByClass(classification, "C"));
        result.put("summary", generateAbcSummary(classification));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:product:hot", key = "#limit", unless = "#result == null")
    public Map<String, Object> getHotSellingProducts(Integer limit) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> hotProducts = biProductAnalysisMapper.getHotSellingProducts(limit);
        
        result.put("hotProducts", hotProducts);
        result.put("limit", limit != null ? limit : 10);
        result.put("totalProducts", hotProducts != null ? hotProducts.size() : 0);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:product:slow", key = "#limit", unless = "#result == null")
    public Map<String, Object> getSlowMovingProducts(Integer limit) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> slowProducts = biProductAnalysisMapper.getSlowMovingProducts(limit);
        
        result.put("slowProducts", slowProducts);
        result.put("limit", limit != null ? limit : 10);
        result.put("totalProducts", slowProducts != null ? slowProducts.size() : 0);
        
        return result;
    }
    
    private double calculateTotalSales(List<Map<String, Object>> trendData) {
        if (trendData == null || trendData.isEmpty()) return 0;
        return trendData.stream()
                .mapToDouble(d -> Double.parseDouble(d.getOrDefault("salesAmount", "0").toString()))
                .sum();
    }
    
    private double calculateAverageSales(List<Map<String, Object>> trendData) {
        if (trendData == null || trendData.isEmpty()) return 0;
        return calculateTotalSales(trendData) / trendData.size();
    }
    
    private String analyzeTrend(List<Map<String, Object>> trendData) {
        if (trendData == null || trendData.size() < 2) return "stable";
        double first = Double.parseDouble(trendData.get(0).getOrDefault("salesAmount", "0").toString());
        double last = Double.parseDouble(trendData.get(trendData.size() - 1).getOrDefault("salesAmount", "0").toString());
        if (last > first * 1.1) return "increasing";
        if (last < first * 0.9) return "decreasing";
        return "stable";
    }
    
    private List<Map<String, Object>> filterByClass(List<Map<String, Object>> classification, String abcClass) {
        if (classification == null) return List.of();
        return classification.stream()
                .filter(item -> abcClass.equals(item.get("abcClass")))
                .toList();
    }
    
    private Map<String, Object> generateAbcSummary(List<Map<String, Object>> classification) {
        if (classification == null || classification.isEmpty()) return Map.of();
        
        long countA = classification.stream().filter(i -> "A".equals(i.get("abcClass"))).count();
        long countB = classification.stream().filter(i -> "B".equals(i.get("abcClass"))).count();
        long countC = classification.stream().filter(i -> "C".equals(i.get("abcClass"))).count();
        
        return Map.of(
                "aCount", countA,
                "bCount", countB,
                "cCount", countC,
                "total", (long) classification.size()
        );
    }
}
