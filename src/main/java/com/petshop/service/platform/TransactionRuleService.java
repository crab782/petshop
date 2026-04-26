package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.TransactionRuleRequest;
import com.petshop.dto.TransactionRuleResponse;
import com.petshop.entity.TransactionRule;
import com.petshop.mapper.TransactionRuleMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionRuleService {

    @Autowired
    private TransactionRuleMapper transactionRuleMapper;

    public List<TransactionRuleResponse> getAllRules() {
        List<TransactionRule> rules = transactionRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public TransactionRuleResponse getRuleById(Integer id) {
        TransactionRule rule = transactionRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("交易规则不存在，ID: " + id);
        }
        return convertToResponse(rule);
    }

    public List<TransactionRuleResponse> getRulesByType(String ruleType) {
        List<TransactionRule> rules = transactionRuleMapper.selectByRuleType(ruleType);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<TransactionRuleResponse> getRulesByStatus(String status) {
        List<TransactionRule> rules = transactionRuleMapper.selectByStatus(status);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public TransactionRuleResponse updateRule(Integer id, TransactionRuleRequest request, Integer updatedBy) {
        TransactionRule existing = transactionRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("交易规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        transactionRuleMapper.updateById(existing);
        return convertToResponse(existing);
    }

    @Transactional
    public int batchUpdateStatus(List<Integer> ids, String status) {
        int count = 0;
        for (Integer id : ids) {
            TransactionRule rule = transactionRuleMapper.selectById(id);
            if (rule != null) {
                rule.setStatus(status);
                rule.setUpdatedAt(LocalDateTime.now());
                transactionRuleMapper.updateById(rule);
                count++;
            }
        }
        return count;
    }

    private TransactionRuleResponse convertToResponse(TransactionRule rule) {
        TransactionRuleResponse response = new TransactionRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
    }
}
