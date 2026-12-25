package com.petshop.service.crm.impl;

import com.petshop.service.crm.CrmUserRiskService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmUserRisk;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class CrmUserRiskServiceImpl implements CrmUserRiskService {

    @Override
    public CrmUserRisk getRiskByUserId(Integer userId) {
        return null;
    }

    @Override
    public List<CrmUserRisk> getRisksByRiskLevel(String riskLevel) {
        return List.of();
    }

    @Override
    public List<CrmUserRisk> getRisksByWarningLevel(String warningLevel) {
        return List.of();
    }

    @Override
    public List<CrmUserRisk> getChurnWarningUsers(Double threshold) {
        return List.of();
    }

    @Override
    public Page<CrmUserRisk> getRisks(int page, int size, String riskLevel, String status) {
        return null;
    }

    @Override
    public void recordViolation(Integer userId, String violationType, String description) {
        // TODO
    }

    @Override
    public void updateRiskLevel(Integer userId, String riskLevel, String description) {
        // TODO
    }

    @Override
    public void updateChurnProbability(Integer userId, Double probability, String reason) {
        // TODO
    }

    @Override
    public void markUserAsWarning(Integer userId, String warningLevel, String remark) {
        // TODO
    }

    @Override
    public Map<String, Object> getRiskStatistics() {
        return Map.of();
    }

    @Override
    public List<CrmUserRisk> getHighRiskUsers() {
        return List.of();
    }

}