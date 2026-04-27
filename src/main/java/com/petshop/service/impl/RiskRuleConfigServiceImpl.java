package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.RiskRuleConfigDTO;
import com.petshop.dto.RiskRuleCreateRequest;
import com.petshop.dto.RiskRuleUpdateRequest;
import com.petshop.entity.RiskRuleConfig;
import com.petshop.mapper.RiskRuleConfigMapper;
import com.petshop.service.RiskRuleConfigService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class RiskRuleConfigServiceImpl implements RiskRuleConfigService {

    @Resource
    private RiskRuleConfigMapper riskRuleConfigMapper;

    @Resource
    private ObjectMapper objectMapper;

    @Override
    public RiskRuleConfigDTO getRuleById(Integer id) {
        RiskRuleConfig config = riskRuleConfigMapper.selectById(id);
        if (config == null) {
            return null;
        }
        return convertToDTO(config);
    }

    @Override
    public RiskRuleConfigDTO getRuleByCode(String ruleCode) {
        RiskRuleConfig config = riskRuleConfigMapper.selectByRuleCode(ruleCode);
        if (config == null) {
            return null;
        }
        return convertToDTO(config);
    }

    @Override
    public List<RiskRuleConfigDTO> getAllRules() {
        List<RiskRuleConfig> configs = riskRuleConfigMapper.selectList(null);
        return configs.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<RiskRuleConfigDTO> getRulesByType(String ruleType) {
        List<RiskRuleConfig> configs = riskRuleConfigMapper.selectByRuleType(ruleType);
        return configs.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<RiskRuleConfigDTO> getEnabledRules() {
        List<RiskRuleConfig> configs = riskRuleConfigMapper.selectEnabledRules();
        return configs.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<RiskRuleConfigDTO> getRulesByPage(int page, int size) {
        Page<RiskRuleConfig> mpPage = new Page<>(page + 1, size);
        Page<RiskRuleConfig> result = riskRuleConfigMapper.selectPage(mpPage, null);
        
        Page<RiskRuleConfigDTO> dtoPage = new Page<>(page + 1, size, result.getTotal());
        dtoPage.setRecords(result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList()));
        return dtoPage;
    }

    @Override
    @Transactional
    public RiskRuleConfigDTO createRule(RiskRuleCreateRequest request, Integer operatorId) {
        RiskRuleConfig config = new RiskRuleConfig();
        BeanUtils.copyProperties(request, config);
        config.setVersion(1);
        config.setCreatedBy(operatorId);
        config.setUpdatedBy(operatorId);
        config.setEnabled(request.getEnabled() != null ? request.getEnabled() : true);
        config.setPriority(request.getPriority() != null ? request.getPriority() : 0);
        config.setCreatedAt(LocalDateTime.now());
        config.setUpdatedAt(LocalDateTime.now());

        riskRuleConfigMapper.insert(config);
        log.info("创建风控规则：{}, 操作人：{}", config.getRuleCode(), operatorId);
        return convertToDTO(config);
    }

    @Override
    @Transactional
    public RiskRuleConfigDTO updateRule(Integer id, RiskRuleUpdateRequest request, Integer operatorId) {
        RiskRuleConfig config = riskRuleConfigMapper.selectById(id);
        if (config == null) {
            throw new RuntimeException("规则不存在：" + id);
        }

        if (request.getRuleName() != null) {
            config.setRuleName(request.getRuleName());
        }
        if (request.getRuleDescription() != null) {
            config.setRuleDescription(request.getRuleDescription());
        }
        if (request.getRuleExpression() != null) {
            config.setRuleExpression(request.getRuleExpression());
        }
        if (request.getPriority() != null) {
            config.setPriority(request.getPriority());
        }
        if (request.getThresholdValue() != null) {
            config.setThresholdValue(request.getThresholdValue());
        }
        if (request.getActionType() != null) {
            config.setActionType(request.getActionType());
        }
        if (request.getEnabled() != null) {
            config.setEnabled(request.getEnabled());
        }
        if (request.getEffectiveAt() != null) {
            config.setEffectiveAt(request.getEffectiveAt());
        }
        if (request.getExpiresAt() != null) {
            config.setExpiresAt(request.getExpiresAt());
        }

        config.setUpdatedBy(operatorId);
        config.setUpdatedAt(LocalDateTime.now());
        config.setVersion(config.getVersion() + 1);

        riskRuleConfigMapper.updateById(config);
        log.info("更新风控规则：{}, 版本：{}, 操作人：{}", config.getRuleCode(), config.getVersion(), operatorId);
        return convertToDTO(config);
    }

    @Override
    @Transactional
    public boolean deleteRule(Integer id) {
        int result = riskRuleConfigMapper.deleteById(id);
        log.info("删除风控规则：{}", id);
        return result > 0;
    }

    @Override
    @Transactional
    public boolean enableRule(Integer id) {
        RiskRuleConfig config = riskRuleConfigMapper.selectById(id);
        if (config == null) {
            return false;
        }
        config.setEnabled(true);
        config.setUpdatedAt(LocalDateTime.now());
        return riskRuleConfigMapper.updateById(config) > 0;
    }

    @Override
    @Transactional
    public boolean disableRule(Integer id) {
        RiskRuleConfig config = riskRuleConfigMapper.selectById(id);
        if (config == null) {
            return false;
        }
        config.setEnabled(false);
        config.setUpdatedAt(LocalDateTime.now());
        return riskRuleConfigMapper.updateById(config) > 0;
    }

    @Override
    @Transactional
    public boolean incrementRuleVersion(Integer id) {
        return riskRuleConfigMapper.incrementVersion(id) > 0;
    }

    @Override
    public List<RiskRuleConfig> evaluateRules(String ruleType, Object context) {
        List<RiskRuleConfig> configs = riskRuleConfigMapper.selectByRuleType(ruleType);
        return configs.stream()
                .filter(RiskRuleConfig::getEnabled)
                .filter(config -> {
                    LocalDateTime now = LocalDateTime.now();
                    return (config.getEffectiveAt() == null || !config.getEffectiveAt().isAfter(now)) &&
                           (config.getExpiresAt() == null || !config.getExpiresAt().isBefore(now));
                })
                .sorted((a, b) -> b.getPriority() - a.getPriority())
                .collect(Collectors.toList());
    }

    private RiskRuleConfigDTO convertToDTO(RiskRuleConfig config) {
        RiskRuleConfigDTO dto = new RiskRuleConfigDTO();
        BeanUtils.copyProperties(config, dto);
        return dto;
    }
}
