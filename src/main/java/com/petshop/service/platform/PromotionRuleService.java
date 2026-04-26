package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.PromotionRuleRequest;
import com.petshop.dto.PromotionRuleResponse;
import com.petshop.entity.PromotionRule;
import com.petshop.mapper.PromotionRuleMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PromotionRuleService {

    @Autowired
    private PromotionRuleMapper promotionRuleMapper;

    public List<PromotionRuleResponse> getAllRules() {
        List<PromotionRule> rules = promotionRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public PromotionRuleResponse getRuleById(Integer id) {
        PromotionRule rule = promotionRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("优惠规则不存在，ID: " + id);
        }
        return convertToResponse(rule);
    }

    public List<PromotionRuleResponse> getRulesByType(String promotionType) {
        List<PromotionRule> rules = promotionRuleMapper.selectByPromotionType(promotionType);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<PromotionRuleResponse> getRulesByStatus(String status) {
        List<PromotionRule> rules = promotionRuleMapper.selectByStatus(status);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PromotionRuleResponse createRule(PromotionRuleRequest request, Integer createdBy) {
        PromotionRule rule = new PromotionRule();
        BeanUtils.copyProperties(request, rule);
        rule.setCreatedBy(createdBy);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());

        promotionRuleMapper.insert(rule);
        return convertToResponse(rule);
    }

    @Transactional
    public PromotionRuleResponse updateRule(Integer id, PromotionRuleRequest request, Integer updatedBy) {
        PromotionRule existing = promotionRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("优惠规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        promotionRuleMapper.updateById(existing);
        return convertToResponse(existing);
    }

    @Transactional
    public void deleteRule(Integer id) {
        PromotionRule rule = promotionRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("优惠规则不存在，ID: " + id);
        }
        promotionRuleMapper.deleteById(id);
    }

    @Transactional
    public int batchUpdateStatus(List<Integer> ids, String status) {
        int count = 0;
        for (Integer id : ids) {
            PromotionRule rule = promotionRuleMapper.selectById(id);
            if (rule != null) {
                rule.setStatus(status);
                rule.setUpdatedAt(LocalDateTime.now());
                promotionRuleMapper.updateById(rule);
                count++;
            }
        }
        return count;
    }

    @Transactional
    public int batchDeleteRules(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            PromotionRule rule = promotionRuleMapper.selectById(id);
            if (rule != null) {
                promotionRuleMapper.deleteById(id);
                count++;
            }
        }
        return count;
    }

    private PromotionRuleResponse convertToResponse(PromotionRule rule) {
        PromotionRuleResponse response = new PromotionRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
    }
}
