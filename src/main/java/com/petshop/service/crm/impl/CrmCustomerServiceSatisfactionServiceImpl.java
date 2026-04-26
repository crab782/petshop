package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmCustomerServiceSatisfaction;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmCustomerServiceSatisfactionMapper;
import com.petshop.service.crm.CrmCustomerServiceSatisfactionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmCustomerServiceSatisfactionServiceImpl implements CrmCustomerServiceSatisfactionService {

    @Resource
    private CrmCustomerServiceSatisfactionMapper satisfactionMapper;

    @Override
    public CrmCustomerServiceSatisfaction getSatisfactionById(Integer id) {
        CrmCustomerServiceSatisfaction satisfaction = satisfactionMapper.selectById(id);
        if (satisfaction == null) {
            throw new ResourceNotFoundException("满意度评价不存在");
        }
        return satisfaction;
    }

    @Override
    public Page<CrmCustomerServiceSatisfaction> getSatisfactions(Integer page, Integer size, Integer agentId, Integer score, LocalDate startDate, LocalDate endDate) {
        Page<CrmCustomerServiceSatisfaction> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmCustomerServiceSatisfaction> wrapper = new LambdaQueryWrapper<>();
        
        if (agentId != null) {
            wrapper.eq(CrmCustomerServiceSatisfaction::getAgentId, agentId);
        }
        
        if (score != null) {
            wrapper.eq(CrmCustomerServiceSatisfaction::getSatisfactionScore, score);
        }
        
        if (startDate != null) {
            wrapper.ge(CrmCustomerServiceSatisfaction::getSurveyDate, startDate);
        }
        
        if (endDate != null) {
            wrapper.le(CrmCustomerServiceSatisfaction::getSurveyDate, endDate);
        }
        
        wrapper.orderByDesc(CrmCustomerServiceSatisfaction::getCreatedAt);
        return satisfactionMapper.selectPage(pageParam, wrapper);
    }

    @Override
    @Transactional
    public CrmCustomerServiceSatisfaction createSatisfaction(CrmCustomerServiceSatisfaction satisfaction) {
        if (satisfaction.getSatisfactionScore() < 1 || satisfaction.getSatisfactionScore() > 5) {
            throw new BadRequestException("满意度评分必须在 1-5 之间");
        }
        
        if (satisfaction.getSurveyDate() == null) {
            satisfaction.setSurveyDate(LocalDate.now());
        }
        
        satisfactionMapper.insert(satisfaction);
        return satisfaction;
    }

    @Override
    @Transactional
    public void deleteSatisfaction(Integer id) {
        satisfactionMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteSatisfactions(List<Integer> ids) {
        satisfactionMapper.deleteBatchIds(ids);
    }

    @Override
    public Map<String, Object> getSatisfactionOverview() {
        Map<String, Object> overview = new HashMap<>();
        
        long totalSatisfactions = satisfactionMapper.selectCount(null);
        
        List<CrmCustomerServiceSatisfaction> allSatisfactions = satisfactionMapper.selectList(null);
        
        if (allSatisfactions.isEmpty()) {
            overview.put("totalSatisfactions", 0);
            overview.put("avgSatisfaction", 0.0);
            overview.put("scoreDistribution", new HashMap<>());
            return overview;
        }
        
        double avgSatisfaction = allSatisfactions.stream()
                .mapToInt(CrmCustomerServiceSatisfaction::getSatisfactionScore)
                .average()
                .orElse(0.0);
        
        double avgServiceAttitude = allSatisfactions.stream()
                .filter(s -> s.getServiceAttitudeScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getServiceAttitudeScore)
                .average()
                .orElse(0.0);
        
        double avgProfessionalism = allSatisfactions.stream()
                .filter(s -> s.getProfessionalismScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getProfessionalismScore)
                .average()
                .orElse(0.0);
        
        double avgResponseSpeed = allSatisfactions.stream()
                .filter(s -> s.getResponseSpeedScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getResponseSpeedScore)
                .average()
                .orElse(0.0);
        
        double avgSolutionEffectiveness = allSatisfactions.stream()
                .filter(s -> s.getSolutionEffectivenessScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getSolutionEffectivenessScore)
                .average()
                .orElse(0.0);
        
        Map<Integer, Long> scoreDistribution = allSatisfactions.stream()
                .collect(Collectors.groupingBy(CrmCustomerServiceSatisfaction::getSatisfactionScore, Collectors.counting()));
        
        overview.put("totalSatisfactions", totalSatisfactions);
        overview.put("avgSatisfaction", avgSatisfaction);
        overview.put("avgServiceAttitude", avgServiceAttitude);
        overview.put("avgProfessionalism", avgProfessionalism);
        overview.put("avgResponseSpeed", avgResponseSpeed);
        overview.put("avgSolutionEffectiveness", avgSolutionEffectiveness);
        overview.put("scoreDistribution", scoreDistribution);
        
        long excellentCount = scoreDistribution.getOrDefault(5, 0L) + scoreDistribution.getOrDefault(4, 0L);
        double excellentRate = totalSatisfactions > 0 ? (double) excellentCount / totalSatisfactions * 100 : 0.0;
        overview.put("excellentRate", excellentRate);
        
        return overview;
    }

    @Override
    public Map<String, Object> getAgentPerformance(Integer agentId) {
        CrmCustomerServiceSatisfaction dummy = new CrmCustomerServiceSatisfaction();
        List<CrmCustomerServiceSatisfaction> agentSatisfactions = satisfactionMapper.selectList(
            new LambdaQueryWrapper<CrmCustomerServiceSatisfaction>()
                .eq(CrmCustomerServiceSatisfaction::getAgentId, agentId)
        );
        
        Map<String, Object> performance = new HashMap<>();
        
        if (agentSatisfactions.isEmpty()) {
            performance.put("totalSatisfactions", 0);
            performance.put("avgSatisfaction", 0.0);
            performance.put("scoreDistribution", new HashMap<>());
            return performance;
        }
        
        long totalSatisfactions = agentSatisfactions.size();
        
        double avgSatisfaction = agentSatisfactions.stream()
                .mapToInt(CrmCustomerServiceSatisfaction::getSatisfactionScore)
                .average()
                .orElse(0.0);
        
        double avgServiceAttitude = agentSatisfactions.stream()
                .filter(s -> s.getServiceAttitudeScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getServiceAttitudeScore)
                .average()
                .orElse(0.0);
        
        double avgProfessionalism = agentSatisfactions.stream()
                .filter(s -> s.getProfessionalismScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getProfessionalismScore)
                .average()
                .orElse(0.0);
        
        double avgResponseSpeed = agentSatisfactions.stream()
                .filter(s -> s.getResponseSpeedScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getResponseSpeedScore)
                .average()
                .orElse(0.0);
        
        double avgSolutionEffectiveness = agentSatisfactions.stream()
                .filter(s -> s.getSolutionEffectivenessScore() != null)
                .mapToInt(CrmCustomerServiceSatisfaction::getSolutionEffectivenessScore)
                .average()
                .orElse(0.0);
        
        Map<Integer, Long> scoreDistribution = agentSatisfactions.stream()
                .collect(Collectors.groupingBy(CrmCustomerServiceSatisfaction::getSatisfactionScore, Collectors.counting()));
        
        performance.put("totalSatisfactions", totalSatisfactions);
        performance.put("avgSatisfaction", avgSatisfaction);
        performance.put("avgServiceAttitude", avgServiceAttitude);
        performance.put("avgProfessionalism", avgProfessionalism);
        performance.put("avgResponseSpeed", avgResponseSpeed);
        performance.put("avgSolutionEffectiveness", avgSolutionEffectiveness);
        performance.put("scoreDistribution", scoreDistribution);
        
        List<CrmCustomerServiceSatisfaction> recentSatisfactions = agentSatisfactions.stream()
                .sorted(Comparator.comparing(CrmCustomerServiceSatisfaction::getCreatedAt).reversed())
                .limit(10)
                .collect(Collectors.toList());
        performance.put("recentSatisfactions", recentSatisfactions);
        
        return performance;
    }

    @Override
    public List<Map<String, Object>> getSatisfactionTrends(LocalDate startDate, LocalDate endDate, String groupBy) {
        List<CrmCustomerServiceSatisfaction> allSatisfactions = satisfactionMapper.selectList(
            new LambdaQueryWrapper<CrmCustomerServiceSatisfaction>()
                .ge(CrmCustomerServiceSatisfaction::getSurveyDate, startDate)
                .le(CrmCustomerServiceSatisfaction::getSurveyDate, endDate)
                .orderByAsc(CrmCustomerServiceSatisfaction::getSurveyDate)
        );
        
        Map<String, List<CrmCustomerServiceSatisfaction>> grouped = new HashMap<>();
        
        for (CrmCustomerServiceSatisfaction s : allSatisfactions) {
            String key;
            if ("week".equals(groupBy)) {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-ww");
                key = s.getSurveyDate().format(formatter);
            } else if ("month".equals(groupBy)) {
                DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
                key = s.getSurveyDate().format(formatter);
            } else {
                key = s.getSurveyDate().toString();
            }
            
            grouped.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }
        
        List<Map<String, Object>> trends = new ArrayList<>();
        for (Map.Entry<String, List<CrmCustomerServiceSatisfaction>> entry : grouped.entrySet()) {
            Map<String, Object> data = new HashMap<>();
            data.put("period", entry.getKey());
            data.put("count", entry.getValue().size());
            
            double avgScore = entry.getValue().stream()
                    .mapToInt(CrmCustomerServiceSatisfaction::getSatisfactionScore)
                    .average()
                    .orElse(0.0);
            data.put("avgScore", avgScore);
            
            trends.add(data);
        }
        
        trends.sort(Comparator.comparing(t -> t.get("period").toString()));
        
        return trends;
    }

    @Override
    public Map<String, Object> getAgentStatistics(Integer agentId) {
        Map<String, Object> statistics = new HashMap<>();
        
        List<CrmCustomerServiceSatisfaction> agentSatisfactions = satisfactionMapper.selectList(
            new LambdaQueryWrapper<CrmCustomerServiceSatisfaction>()
                .eq(CrmCustomerServiceSatisfaction::getAgentId, agentId)
        );
        
        if (agentSatisfactions.isEmpty()) {
            statistics.put("totalSatisfactions", 0);
            statistics.put("avgSatisfaction", 0.0);
            return statistics;
        }
        
        long totalSatisfactions = agentSatisfactions.size();
        
        double avgSatisfaction = agentSatisfactions.stream()
                .mapToInt(CrmCustomerServiceSatisfaction::getSatisfactionScore)
                .average()
                .orElse(0.0);
        
        long excellentCount = agentSatisfactions.stream()
                .filter(s -> s.getSatisfactionScore() >= 4)
                .count();
        
        double excellentRate = (double) excellentCount / totalSatisfactions * 100;
        
        statistics.put("totalSatisfactions", totalSatisfactions);
        statistics.put("avgSatisfaction", avgSatisfaction);
        statistics.put("excellentCount", excellentCount);
        statistics.put("excellentRate", excellentRate);
        
        return statistics;
    }

    @Override
    @Transactional
    public CrmCustomerServiceSatisfaction replySatisfaction(Integer satisfactionId, String replyContent) {
        CrmCustomerServiceSatisfaction satisfaction = getSatisfactionById(satisfactionId);
        
        satisfaction.setIsReply(true);
        satisfaction.setReplyContent(replyContent);
        satisfaction.setReplyTime(LocalDateTime.now());
        satisfactionMapper.updateById(satisfaction);
        
        return satisfaction;
    }
}
