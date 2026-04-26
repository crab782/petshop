package com.petshop.service.bi.impl;

import com.petshop.mapper.bi.BiMultiDimensionAnalysisMapper;
import com.petshop.service.bi.BiMultiDimensionAnalysisService;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BiMultiDimensionAnalysisServiceImpl implements BiMultiDimensionAnalysisService {
    
    private final BiMultiDimensionAnalysisMapper biMultiDimensionAnalysisMapper;
    
    public BiMultiDimensionAnalysisServiceImpl(BiMultiDimensionAnalysisMapper biMultiDimensionAnalysisMapper) {
        this.biMultiDimensionAnalysisMapper = biMultiDimensionAnalysisMapper;
    }
    
    @Override
    @Cacheable(value = "bi:multi:time", key = "#dimension + '-' + #startDate + '-' + #endDate + '-' + #metrics.toString()", unless = "#result == null")
    public Map<String, Object> analyzeByTimeDimension(String dimension, String startDate, String endDate, List<String> metrics) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> analysisData = biMultiDimensionAnalysisMapper.analyzeByTimeDimension(dimension, startDate, endDate, metrics);
        
        result.put("dimension", "time");
        result.put("timeDimension", dimension != null ? dimension : "day");
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("metrics", metrics);
        result.put("analysisData", analysisData);
        result.put("summary", generateTimeSummary(analysisData, metrics));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:multi:region", key = "#regionLevel + '-' + #metrics.toString()", unless = "#result == null")
    public Map<String, Object> analyzeByRegionDimension(String regionLevel, List<String> metrics) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> analysisData = biMultiDimensionAnalysisMapper.analyzeByRegionDimension(regionLevel, metrics);
        
        result.put("dimension", "region");
        result.put("regionLevel", regionLevel != null ? regionLevel : "province");
        result.put("metrics", metrics);
        result.put("analysisData", analysisData);
        result.put("topRegions", getTopRegions(analysisData));
        result.put("regionDistribution", getRegionDistribution(analysisData));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:multi:category", key = "#categoryType + '-' + #metrics.toString()", unless = "#result == null")
    public Map<String, Object> analyzeByCategoryDimension(String categoryType, List<String> metrics) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> analysisData = biMultiDimensionAnalysisMapper.analyzeByCategoryDimension(categoryType, metrics);
        
        result.put("dimension", "category");
        result.put("categoryType", categoryType != null ? categoryType : "product");
        result.put("metrics", metrics);
        result.put("analysisData", analysisData);
        result.put("categoryRanking", getCategoryRanking(analysisData));
        result.put("categoryConcentration", calculateCategoryConcentration(analysisData));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:multi:user", key = "#userType + '-' + #metrics.toString()", unless = "#result == null")
    public Map<String, Object> analyzeByUserDimension(String userType, List<String> metrics) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> analysisData = biMultiDimensionAnalysisMapper.analyzeByUserDimension(userType, metrics);
        
        result.put("dimension", "user");
        result.put("userType", userType != null ? userType : "all");
        result.put("metrics", metrics);
        result.put("analysisData", analysisData);
        result.put("userSegmentation", getUserSegmentation(analysisData));
        result.put("behaviorPatterns", getBehaviorPatterns(analysisData));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:multi:custom", key = "#dimensions.toString() + '-' + #metrics.toString() + '-' + #filters.hashCode()", unless = "#result == null")
    public Map<String, Object> customDimensionAnalysis(List<String> dimensions, List<String> metrics, Map<String, Object> filters) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> analysisData = biMultiDimensionAnalysisMapper.customDimensionAnalysis(dimensions, metrics, filters);
        
        result.put("analysisType", "custom");
        result.put("dimensions", dimensions);
        result.put("metrics", metrics);
        result.put("filters", filters);
        result.put("analysisData", analysisData);
        result.put("dataSize", analysisData != null ? analysisData.size() : 0);
        result.put("insights", generateCustomInsights(analysisData, metrics));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:multi:drilldown", key = "#dimension + '-' + #value + '-' + #metrics.toString()", unless = "#result == null")
    public Map<String, Object> drillDown(String dimension, String value, List<String> metrics) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> drillDownData = biMultiDimensionAnalysisMapper.drillDown(dimension, value, metrics);
        
        result.put("drillDownDimension", dimension);
        result.put("drillDownValue", value);
        result.put("metrics", metrics);
        result.put("drillDownData", drillDownData);
        result.put("parentValue", value);
        result.put("childCount", drillDownData != null ? drillDownData.size() : 0);
        result.put("detailAnalysis", generateDrillDownAnalysis(drillDownData, metrics));
        
        return result;
    }
    
    private Map<String, Object> generateTimeSummary(List<Map<String, Object>> data, List<String> metrics) {
        if (data == null || data.isEmpty()) return Map.of();
        
        Map<String, Object> summary = new HashMap<>();
        for (String metric : metrics) {
            double sum = data.stream()
                    .mapToDouble(d -> Double.parseDouble(d.getOrDefault(metric, "0").toString()))
                    .sum();
            double avg = sum / data.size();
            summary.put(metric + "Sum", sum);
            summary.put(metric + "Avg", avg);
        }
        return summary;
    }
    
    private List<Map<String, Object>> getTopRegions(List<Map<String, Object>> data) {
        if (data == null) return List.of();
        return data.stream()
                .sorted((d1, d2) -> Double.compare(
                        Double.parseDouble(d2.getOrDefault("totalValue", "0").toString()),
                        Double.parseDouble(d1.getOrDefault("totalValue", "0").toString())))
                .limit(10)
                .toList();
    }
    
    private Map<String, Object> getRegionDistribution(List<Map<String, Object>> data) {
        if (data == null || data.isEmpty()) return Map.of();
        
        double total = data.stream()
                .mapToDouble(d -> Double.parseDouble(d.getOrDefault("totalValue", "0").toString()))
                .sum();
        
        Map<String, Object> distribution = new HashMap<>();
        for (Map<String, Object> region : data) {
            String regionName = region.getOrDefault("regionName", "unknown").toString();
            double value = Double.parseDouble(region.getOrDefault("totalValue", "0").toString());
            distribution.put(regionName, Map.of("value", value, "percentage", total > 0 ? value / total : 0));
        }
        return distribution;
    }
    
    private List<Map<String, Object>> getCategoryRanking(List<Map<String, Object>> data) {
        if (data == null) return List.of();
        return data.stream()
                .sorted((d1, d2) -> Double.compare(
                        Double.parseDouble(d2.getOrDefault("salesAmount", "0").toString()),
                        Double.parseDouble(d1.getOrDefault("salesAmount", "0").toString())))
                .toList();
    }
    
    private Map<String, Object> calculateCategoryConcentration(List<Map<String, Object>> data) {
        if (data == null || data.isEmpty()) return Map.of();
        
        double total = data.stream()
                .mapToDouble(d -> Double.parseDouble(d.getOrDefault("salesAmount", "0").toString()))
                .sum();
        
        double top3Concentration = data.stream()
                .sorted((d1, d2) -> Double.compare(
                        Double.parseDouble(d2.getOrDefault("salesAmount", "0").toString()),
                        Double.parseDouble(d1.getOrDefault("salesAmount", "0").toString())))
                .limit(3)
                .mapToDouble(d -> Double.parseDouble(d.getOrDefault("salesAmount", "0").toString()))
                .sum();
        
        return Map.of(
                "totalSales", total,
                "top3Sales", top3Concentration,
                "concentrationRate", total > 0 ? top3Concentration / total : 0
        );
    }
    
    private Map<String, Object> getUserSegmentation(List<Map<String, Object>> data) {
        if (data == null || data.isEmpty()) return Map.of();
        
        long highValue = data.stream()
                .filter(d -> Double.parseDouble(d.getOrDefault("totalValue", "0").toString()) > 1000)
                .count();
        long midValue = data.stream()
                .filter(d -> {
                    double v = Double.parseDouble(d.getOrDefault("totalValue", "0").toString());
                    return v >= 100 && v <= 1000;
                })
                .count();
        long lowValue = data.stream()
                .filter(d -> Double.parseDouble(d.getOrDefault("totalValue", "0").toString()) < 100)
                .count();
        
        return Map.of(
                "highValueUsers", highValue,
                "midValueUsers", midValue,
                "lowValueUsers", lowValue
        );
    }
    
    private Map<String, Object> getBehaviorPatterns(List<Map<String, Object>> data) {
        if (data == null || data.isEmpty()) return Map.of();
        
        double avgFrequency = data.stream()
                .mapToDouble(d -> Double.parseDouble(d.getOrDefault("frequency", "0").toString()))
                .average()
                .orElse(0);
        
        double avgRecency = data.stream()
                .mapToDouble(d -> Double.parseDouble(d.getOrDefault("recency", "0").toString()))
                .average()
                .orElse(0);
        
        return Map.of(
                "averageFrequency", avgFrequency,
                "averageRecency", avgRecency
        );
    }
    
    private Map<String, Object> generateCustomInsights(List<Map<String, Object>> data, List<String> metrics) {
        if (data == null || data.isEmpty()) return Map.of("insight", "数据不足");
        
        Map<String, Object> insights = new HashMap<>();
        insights.put("dataPoints", data.size());
        insights.put("metricsAnalyzed", metrics.size());
        insights.put("hasData", true);
        
        return insights;
    }
    
    private Map<String, Object> generateDrillDownAnalysis(List<Map<String, Object>> data, List<String> metrics) {
        if (data == null || data.isEmpty()) return Map.of("analysis", "无详细数据");
        
        Map<String, Object> analysis = new HashMap<>();
        analysis.put("detailCount", data.size());
        analysis.put("metrics", metrics);
        
        for (String metric : metrics) {
            double total = data.stream()
                    .mapToDouble(d -> Double.parseDouble(d.getOrDefault(metric, "0").toString()))
                    .sum();
            analysis.put(metric + "Total", total);
        }
        
        return analysis;
    }
}
