package com.petshop.service;

import com.petshop.dto.FunnelStatisticsDTO;
import com.petshop.entity.ConversionFunnel;
import com.petshop.entity.FunnelStep;

import java.time.LocalDateTime;
import java.util.List;

public interface ConversionFunnelService {

    ConversionFunnel createFunnel(ConversionFunnel funnel);

    FunnelStep trackFunnelStep(Long funnelId, Long userId, Integer stepNumber);

    FunnelStatisticsDTO getFunnelStatistics(Long funnelId, LocalDateTime startTime, LocalDateTime endTime);

    ConversionFunnel getFunnelById(Long funnelId);

    List<ConversionFunnel> getAllFunnels();

    void deleteFunnel(Long funnelId);

    List<FunnelStep> getUserFunnelProgress(Long funnelId, Long userId);
}
