package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.AppointmentRuleRequest;
import com.petshop.dto.AppointmentRuleResponse;
import com.petshop.entity.AppointmentRule;
import com.petshop.mapper.AppointmentRuleMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AppointmentRuleService {

    @Autowired
    private AppointmentRuleMapper appointmentRuleMapper;

    public List<AppointmentRuleResponse> getAllRules() {
        List<AppointmentRule> rules = appointmentRuleMapper.selectList(null);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public AppointmentRuleResponse getRuleById(Integer id) {
        AppointmentRule rule = appointmentRuleMapper.selectById(id);
        if (rule == null) {
            throw new RuntimeException("预约规则不存在，ID: " + id);
        }
        return convertToResponse(rule);
    }

    public List<AppointmentRuleResponse> getRulesByType(String ruleType) {
        List<AppointmentRule> rules = appointmentRuleMapper.selectByRuleType(ruleType);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    public List<AppointmentRuleResponse> getRulesByStatus(String status) {
        List<AppointmentRule> rules = appointmentRuleMapper.selectByStatus(status);
        return rules.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentRuleResponse updateRule(Integer id, AppointmentRuleRequest request, Integer updatedBy) {
        AppointmentRule existing = appointmentRuleMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("预约规则不存在，ID: " + id);
        }

        BeanUtils.copyProperties(request, existing, "id", "createdBy", "createdAt");
        existing.setUpdatedAt(LocalDateTime.now());

        appointmentRuleMapper.updateById(existing);
        return convertToResponse(existing);
    }

    @Transactional
    public int batchUpdateStatus(List<Integer> ids, String status) {
        int count = 0;
        for (Integer id : ids) {
            AppointmentRule rule = appointmentRuleMapper.selectById(id);
            if (rule != null) {
                rule.setStatus(status);
                rule.setUpdatedAt(LocalDateTime.now());
                appointmentRuleMapper.updateById(rule);
                count++;
            }
        }
        return count;
    }

    private AppointmentRuleResponse convertToResponse(AppointmentRule rule) {
        AppointmentRuleResponse response = new AppointmentRuleResponse();
        BeanUtils.copyProperties(rule, response);
        return response;
    }
}
