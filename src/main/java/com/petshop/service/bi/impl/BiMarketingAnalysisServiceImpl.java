package com.petshop.service.bi.impl;

import com.petshop.mapper.bi.BiMarketingAnalysisMapper;
import com.petshop.service.bi.BiMarketingAnalysisService;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class BiMarketingAnalysisServiceImpl implements BiMarketingAnalysisService {
    
    private final BiMarketingAnalysisMapper biMarketingAnalysisMapper;
    
    public BiMarketingAnalysisServiceImpl(BiMarketingAnalysisMapper biMarketingAnalysisMapper) {
        this.biMarketingAnalysisMapper = biMarketingAnalysisMapper;
    }
    
    @Override
    @Cacheable(value = "bi:marketing:campaign", key = "#campaignId + '-' + #startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getCampaignParticipation(Long campaignId, String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> participationData = biMarketingAnalysisMapper.getCampaignParticipation(campaignId, startDate, endDate);
        
        result.put("campaignId", campaignId);
        result.put("participationData", participationData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("totalParticipants", participationData != null ? participationData.get("totalParticipants") : 0);
        result.put("targetAudience", participationData != null ? participationData.get("targetAudience") : 0);
        result.put("participationRate", participationData != null ? participationData.get("participationRate") : 0);
        result.put("participantTrend", participationData != null ? participationData.get("participantTrend") : null);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:marketing:conversion", key = "#campaignId + '-' + #startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getConversionRateAnalysis(Long campaignId, String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> conversionData = biMarketingAnalysisMapper.getConversionRateAnalysis(campaignId, startDate, endDate);
        
        result.put("campaignId", campaignId);
        result.put("conversionData", conversionData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("totalExposures", conversionData != null ? conversionData.get("totalExposures") : 0);
        result.put("totalClicks", conversionData != null ? conversionData.get("totalClicks") : 0);
        result.put("totalConversions", conversionData != null ? conversionData.get("totalConversions") : 0);
        result.put("clickThroughRate", conversionData != null ? conversionData.get("clickThroughRate") : 0);
        result.put("conversionRate", conversionData != null ? conversionData.get("conversionRate") : 0);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:marketing:roi", key = "#campaignId + '-' + #startDate + '-' + #endDate", unless = "#result == null")
    public Map<String, Object> getRoiAnalysis(Long campaignId, String startDate, String endDate) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> roiData = biMarketingAnalysisMapper.getRoiAnalysis(campaignId, startDate, endDate);
        
        result.put("campaignId", campaignId);
        result.put("roiData", roiData);
        result.put("period", Map.of("startDate", startDate, "endDate", endDate));
        result.put("totalCost", roiData != null ? roiData.get("totalCost") : 0);
        result.put("totalRevenue", roiData != null ? roiData.get("totalRevenue") : 0);
        result.put("roi", roiData != null ? roiData.get("roi") : 0);
        result.put("roas", roiData != null ? roiData.get("roas") : 0);
        result.put("profit", roiData != null ? roiData.get("profit") : 0);
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:marketing:compare", key = "#campaignIds.toString()", unless = "#result == null")
    public Map<String, Object> compareCampaigns(List<Long> campaignIds) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> comparison = biMarketingAnalysisMapper.compareCampaigns(campaignIds);
        
        result.put("comparison", comparison);
        result.put("campaignCount", campaignIds != null ? campaignIds.size() : 0);
        result.put("bestRoi", findBestRoi(comparison));
        result.put("bestConversion", findBestConversion(comparison));
        result.put("averageRoi", calculateAverageRoi(comparison));
        
        return result;
    }
    
    @Override
    @Cacheable(value = "bi:marketing:channel", key = "#channel", unless = "#result == null")
    public Map<String, Object> getChannelEffectivenessAnalysis(String channel) {
        Map<String, Object> result = new HashMap<>();
        
        Map<String, Object> channelData = biMarketingAnalysisMapper.getChannelEffectivenessAnalysis(channel);
        
        result.put("channel", channel);
        result.put("channelData", channelData);
        result.put("totalUsers", channelData != null ? channelData.get("totalUsers") : 0);
        result.put("conversionRate", channelData != null ? channelData.get("conversionRate") : 0);
        result.put("averageOrderValue", channelData != null ? channelData.get("averageOrderValue") : 0);
        result.put("customerAcquisitionCost", channelData != null ? channelData.get("customerAcquisitionCost") : 0);
        result.put("lifetimeValue", channelData != null ? channelData.get("lifetimeValue") : 0);
        
        return result;
    }
    
    private Map<String, Object> findBestRoi(List<Map<String, Object>> campaigns) {
        if (campaigns == null || campaigns.isEmpty()) return null;
        return campaigns.stream()
                .max((c1, c2) -> Double.compare(
                        Double.parseDouble(c1.getOrDefault("roi", "0").toString()),
                        Double.parseDouble(c2.getOrDefault("roi", "0").toString())))
                .orElse(null);
    }
    
    private Map<String, Object> findBestConversion(List<Map<String, Object>> campaigns) {
        if (campaigns == null || campaigns.isEmpty()) return null;
        return campaigns.stream()
                .max((c1, c2) -> Double.compare(
                        Double.parseDouble(c1.getOrDefault("conversionRate", "0").toString()),
                        Double.parseDouble(c2.getOrDefault("conversionRate", "0").toString())))
                .orElse(null);
    }
    
    private double calculateAverageRoi(List<Map<String, Object>> campaigns) {
        if (campaigns == null || campaigns.isEmpty()) return 0;
        return campaigns.stream()
                .mapToDouble(c -> Double.parseDouble(c.getOrDefault("roi", "0").toString()))
                .average()
                .orElse(0);
    }
}
