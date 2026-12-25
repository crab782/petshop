package com.petshop.merchant.lifecycle.service.impl;

import com.petshop.merchant.lifecycle.service.CreditScoreRuleService;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.merchant.lifecycle.dto.CreditScoreRuleDTO;
import com.petshop.merchant.lifecycle.entity.CreditScoreRule;
import com.petshop.merchant.lifecycle.mapper.CreditScoreRuleMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 信用评分规则服务实现类
 * 
 * 实现信用评分规则的管理逻辑。
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CreditScoreRuleServiceImpl extends ServiceImpl<CreditScoreRuleMapper, CreditScoreRule>
        implements CreditScoreRuleService {

    @Override
    public List<CreditScoreRuleDTO> getActiveRules() {
        return baseMapper.selectActiveRules().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CreditScoreRuleDTO> getRuleList(String ruleType, Boolean isActive) {
        LambdaQueryWrapper<CreditScoreRule> wrapper = new LambdaQueryWrapper<>();

        if (ruleType != null && !ruleType.isEmpty()) {
            wrapper.eq(CreditScoreRule::getRuleType, ruleType);
        }

        if (isActive != null) {
            wrapper.eq(CreditScoreRule::getIsActive, isActive);
        }

        wrapper.orderByDesc(CreditScoreRule::getWeight);

        return list(wrapper).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CreditScoreRuleDTO getRuleByIndicator(String indicator) {
        CreditScoreRule rule = baseMapper.selectByIndicator(indicator);
        return rule != null ? convertToDTO(rule) : null;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CreditScoreRuleDTO createRule(CreditScoreRule rule) {
        rule.setIsActive(true);
        save(rule);
        log.info("创建信用评分规则成功，ruleId: {}, ruleName: {}", rule.getId(), rule.getRuleName());
        return convertToDTO(rule);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CreditScoreRuleDTO updateRule(CreditScoreRule rule) {
        updateById(rule);
        log.info("更新信用评分规则成功，ruleId: {}", rule.getId());
        return convertToDTO(rule);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteRule(Long id) {
        removeById(id);
        log.info("删除信用评分规则成功，ruleId: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void toggleRuleStatus(Long id, Boolean isActive) {
        CreditScoreRule rule = getById(id);
        if (rule != null) {
            rule.setIsActive(isActive);
            updateById(rule);
            log.info("切换信用评分规则状态成功，ruleId: {}, isActive: {}", id, isActive);
        }
    }

    private CreditScoreRuleDTO convertToDTO(CreditScoreRule rule) {
        CreditScoreRuleDTO dto = new CreditScoreRuleDTO();
        dto.setId(rule.getId());
        dto.setRuleName(rule.getRuleName());
        dto.setRuleType(rule.getRuleType());
        dto.setRuleTypeName("positive".equals(rule.getRuleType()) ? "正面规则" : "负面规则");
        dto.setIndicator(rule.getIndicator());
        dto.setWeight(rule.getWeight());
        dto.setScoreChange(rule.getScoreChange());
        dto.setTriggerCondition(rule.getTriggerCondition());
        dto.setDescription(rule.getDescription());
        dto.setIsActive(rule.getIsActive());
        dto.setCreatedTime(rule.getCreatedTime());
        dto.setUpdatedTime(rule.getUpdatedTime());
        return dto;
    }
}
