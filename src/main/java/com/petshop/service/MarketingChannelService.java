package com.petshop.service;

import com.petshop.dto.ChannelStatsDTO;
import com.petshop.dto.MarketingChannelDTO;
import com.petshop.dto.MarketingOverviewDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface MarketingChannelService {
    
    MarketingChannelDTO getChannelById(Integer id);
    
    List<MarketingChannelDTO> getAllChannels();
    
    Page<MarketingChannelDTO> getChannels(Pageable pageable);
    
    Page<MarketingChannelDTO> searchChannels(String keyword, String type, String status, Pageable pageable);
    
    MarketingChannelDTO createChannel(MarketingChannelDTO channelDTO);
    
    MarketingChannelDTO updateChannel(MarketingChannelDTO channelDTO);
    
    void deleteChannel(Integer id);
    
    void batchDeleteChannels(List<Integer> ids);
    
    MarketingChannelDTO activateChannel(Integer id);
    
    MarketingChannelDTO deactivateChannel(Integer id);
    
    ChannelStatsDTO getChannelStatistics(Integer channelId);
    
    MarketingOverviewDTO getMarketingOverview();
    
    List<ChannelStatsDTO> getChannelStatsByDateRange(String startDate, String endDate);
    
    Map<String, Object> analyzeChannelEffectiveness(Integer channelId);
}
