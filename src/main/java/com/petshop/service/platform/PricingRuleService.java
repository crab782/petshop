package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.PricingRuleRequest;
import com.petshop.dto.PricingRuleResponse;
import com.petshop.entity.PricingRule;
import com.petshop.mapper.PricingRuleMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PricingRuleService {

    @Autowired
    private PricingRuleMapper pricingRuleMapper;

    public List<PricingRuleResponse> getAllRules() {
        List<PricingRule> rules = pricingRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public Page<PricingRuleResponse> getRulesByPage(Pageable pageable) {
        Page<PricingRule> mpPage = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<PricingRule> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(PricingRule::getCreatedAt);
        Page<PricingRule> page = pricingRuleMapper.selectPage(mpPage, wrapper);
        
        List<PricingRuleResponse> responses = page.getRecords().stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
        
        Page<PricingRuleResponse> responsePage = new Page<>(
                pageable.getPageNumber() + 1,
                pageable.getPageSize(),
                page.getTotal()
        );
        responsePage.setRecords(responses);
        return responsePage;
    }

    public PricingRuleResponse getRuleById(Integer id) {
        PricingRule rule = pricingRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("定价规则不存在，ID: " + id);
        }
        return convertToResponse(rule);
    }

    public List<PricingRuleResponse> getRulesByType(String ruleType) {
        List<PricingRule> rules = pricingRuleMapper.selectByRuleType(ruleType);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<PricingRuleResponse> getRulesByStatus(String status) {
        List<PricingRule> rules = pricingRuleMapper.selectByStatus(status);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PricingRuleResponse createRule(PricingRuleRequest request, Integer createdBy) {
        PricingRule rule = new PricingRule();
        BeanUtils.copyProperties(request, rule);
        rule.setCreatedBy(createdBy);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());

        pricingRuleMapper.insert(rule);
        return convertToResponse(rule);
    }

    @Transactional
    public PricingRuleResponse updateRule(Integer id, PricingRuleRequest request, Integer updatedBy) {
        PricingRule existing = pricingRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("定价规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        pricingRuleMapper.updateById(existing);
        return convertToResponse(existing);
    }

    @Transactional
    public void deleteRule(Integer id) {
        PricingRule rule = pricingRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("定价规则不存在，ID: " + id);
        }
        pricingRuleMapper.deleteById(id);
    }

    @Transactional
    public int batchUpdateStatus(List<Integer> ids, String status) {
        int count = 0;
        for (Integer id : ids) {
            PricingRule rule = pricingRuleMapper.selectById(id);
            if (rule != null) {
                rule.setStatus(status);
                rule.setUpdatedAt(LocalDateTime.now());
                pricingRuleMapper.updateById(rule);
                count++;
            }
        }
        return count;
    }

    @Transactional
    public int batchDeleteRules(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            PricingRule rule = pricingRuleMapper.selectById(id);
            if (rule != null) {
                pricingRuleMapper.deleteById(id);
                count++;
            }
        }
        return count;
    }

    @Transactional
    public PricingRuleResponse toggleRuleStatus(Integer id) {
        PricingRule rule = pricingRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("定价规则不存在，ID: " + id);
        }
        
        rule.setStatus("active".equals(rule.getStatus()) ? "inactive" : "active");
        rule.setUpdatedAt(LocalDateTime.now());
        
        pricingRuleMapper.updateById(rule);
        return convertToResponse(rule);
    }

    private PricingRuleResponse convertToResponse(PricingRule rule) {
        PricingRuleResponse response = new PricingRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
    }
}
