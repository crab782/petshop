package com.petshop.service.bi;

import java.util.List;
import java.util.Map;

public interface BiMarketingAnalysisService {
    
    Map<String, Object> getCampaignParticipation(Long campaignId, String startDate, String endDate);
    
    Map<String, Object> getConversionRateAnalysis(Long campaignId, String startDate, String endDate);
    
    Map<String, Object> getRoiAnalysis(Long campaignId, String startDate, String endDate);
    
    Map<String, Object> compareCampaigns(List<Long> campaignIds);
    
    Map<String, Object> getChannelEffectivenessAnalysis(String channel);
}
