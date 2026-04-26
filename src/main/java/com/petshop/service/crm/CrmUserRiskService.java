package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmUserRisk;

import java.util.List;
import java.util.Map;

public interface CrmUserRiskService {

    CrmUserRisk getRiskByUserId(Integer userId);

    List<CrmUserRisk> getRisksByRiskLevel(String riskLevel);

    List<CrmUserRisk> getRisksByWarningLevel(String warningLevel);

    List<CrmUserRisk> getChurnWarningUsers(Double threshold);

    Page<CrmUserRisk> getRisks(int page, int size, String riskLevel, String status);

    void recordViolation(Integer userId, String violationType, String description);

    void updateRiskLevel(Integer userId, String riskLevel, String description);

    void updateChurnProbability(Integer userId, Double probability, String reason);

    void markUserAsWarning(Integer userId, String warningLevel, String remark);

    Map<String, Object> getRiskStatistics();

    List<CrmUserRisk> getHighRiskUsers();
}
