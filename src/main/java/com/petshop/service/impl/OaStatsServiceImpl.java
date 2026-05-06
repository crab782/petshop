package com.petshop.service.impl;

import com.petshop.service.impl.OaStatsServiceImpl;


import com.petshop.service.OaStatsService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.Map;

@Service
public class OaStatsServiceImpl implements OaStatsService {

    @Override
    public Map<String, Object> getDashboardOverview(Integer merchantId, Integer userId) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getApprovalStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getTaskStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        return Map.of();
    }

    @Override
    public Map<String, Object> getMeetingStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        return Map.of();
    }

    @Override
    public byte[] exportApprovalReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        return null;
    }

    @Override
    public byte[] exportTaskReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        return null;
    }

    @Override
    public byte[] exportMeetingReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        return null;
    }

    @Override
    public byte[] exportComprehensiveReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type) {
        return null;
    }
}
