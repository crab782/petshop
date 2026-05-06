package com.petshop.service.impl;

import com.petshop.entity.ConversionFunnel;
import com.petshop.entity.FunnelStep;
import com.petshop.service.impl.ConversionFunnelServiceImpl;


import com.petshop.dto.FunnelStatisticsDTO;
import com.petshop.service.ConversionFunnelService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ConversionFunnelServiceImpl implements ConversionFunnelService {

    @Override
    public ConversionFunnel createFunnel(ConversionFunnel funnel) {
        return null;
    }

    @Override
    public FunnelStep trackFunnelStep(Long funnelId, Long userId, Integer stepNumber) {
        return null;
    }

    @Override
    public FunnelStatisticsDTO getFunnelStatistics(Long funnelId, LocalDateTime startTime, LocalDateTime endTime) {
        return null;
    }

    @Override
    public ConversionFunnel getFunnelById(Long funnelId) {
        return null;
    }

    @Override
    public List<ConversionFunnel> getAllFunnels() {
        return List.of();
    }

    @Override
    public void deleteFunnel(Long funnelId) {
        // TODO: implement
    }

    @Override
    public List<FunnelStep> getUserFunnelProgress(Long funnelId, Long userId) {
        return List.of();
    }
}
