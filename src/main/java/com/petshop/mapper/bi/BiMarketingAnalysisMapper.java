package com.petshop.mapper.bi;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;
import java.util.Map;

@Mapper
public interface BiMarketingAnalysisMapper {
    
    Map<String, Object> getCampaignParticipation(@Param("campaignId") Long campaignId, 
                                                  @Param("startDate") String startDate, 
                                                  @Param("endDate") String endDate);
    
    Map<String, Object> getConversionRateAnalysis(@Param("campaignId") Long campaignId, 
                                                   @Param("startDate") String startDate, 
                                                   @Param("endDate") String endDate);
    
    Map<String, Object> getRoiAnalysis(@Param("campaignId") Long campaignId, 
                                        @Param("startDate") String startDate, 
                                        @Param("endDate") String endDate);
    
    List<Map<String, Object>> compareCampaigns(@Param("campaignIds") List<Long> campaignIds);
    
    Map<String, Object> getChannelEffectivenessAnalysis(@Param("channel") String channel);
}
