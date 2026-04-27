package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.RiskRuleHitLogDTO;
import com.petshop.entity.RiskRuleHitLog;

import java.time.LocalDateTime;
import java.util.List;

public interface RiskRuleHitLogService {

    RiskRuleHitLogDTO getLogById(Integer id);

    List<RiskRuleHitLogDTO> getLogsByRuleId(Integer ruleId);

    List<RiskRuleHitLogDTO> getLogsByEntityTypeAndEntityId(String entityType, Integer entityId);

    List<RiskRuleHitLogDTO> getLogsByUserId(Integer userId);

    List<RiskRuleHitLogDTO> getLogsByMerchantId(Integer merchantId);

    List<RiskRuleHitLogDTO> getLogsByTimeRange(LocalDateTime startTime, LocalDateTime endTime);

    Page<RiskRuleHitLogDTO> getLogsByPage(int page, int size);

    long countByRuleId(Integer ruleId);

    long countByTimeRange(LocalDateTime startTime, LocalDateTime endTime);

    long countByRuleIdAndTimeRange(Integer ruleId, LocalDateTime startTime, LocalDateTime endTime);

    RiskRuleHitLog createLog(RiskRuleHitLog log);

    void logRuleHit(RiskRuleHitLog log);
}
