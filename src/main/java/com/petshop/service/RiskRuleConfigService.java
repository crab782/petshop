package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.RiskRuleConfigDTO;
import com.petshop.dto.RiskRuleCreateRequest;
import com.petshop.dto.RiskRuleUpdateRequest;
import com.petshop.entity.RiskRuleConfig;

import java.util.List;

public interface RiskRuleConfigService {

    RiskRuleConfigDTO getRuleById(Integer id);

    RiskRuleConfigDTO getRuleByCode(String ruleCode);

    List<RiskRuleConfigDTO> getAllRules();

    List<RiskRuleConfigDTO> getRulesByType(String ruleType);

    List<RiskRuleConfigDTO> getEnabledRules();

    Page<RiskRuleConfigDTO> getRulesByPage(int page, int size);

    RiskRuleConfigDTO createRule(RiskRuleCreateRequest request, Integer operatorId);

    RiskRuleConfigDTO updateRule(Integer id, RiskRuleUpdateRequest request, Integer operatorId);

    boolean deleteRule(Integer id);

    boolean enableRule(Integer id);

    boolean disableRule(Integer id);

    boolean incrementRuleVersion(Integer id);

    List<RiskRuleConfig> evaluateRules(String ruleType, Object context);
}
