package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.FunnelStatisticsDTO;
import com.petshop.entity.ConversionFunnel;
import com.petshop.entity.FunnelStep;
import com.petshop.mapper.ConversionFunnelMapper;
import com.petshop.mapper.FunnelStepMapper;
import com.petshop.service.ConversionFunnelService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ConversionFunnelServiceImpl implements ConversionFunnelService {

    @Resource
    private ConversionFunnelMapper conversionFunnelMapper;

    @Resource
    private FunnelStepMapper funnelStepMapper;

    @Override
    @Transactional
    public ConversionFunnel createFunnel(ConversionFunnel funnel) {
        funnel.setStatus("active");
        funnel.setCreatedAt(LocalDateTime.now());
        funnel.setUpdatedAt(LocalDateTime.now());
        conversionFunnelMapper.insert(funnel);
        return funnel;
    }

    @Override
    @Transactional
    public FunnelStep trackFunnelStep(Long funnelId, Long userId, Integer stepNumber) {
        ConversionFunnel funnel = conversionFunnelMapper.selectById(funnelId);
        if (funnel == null) {
            throw new RuntimeException("转化漏斗不存在");
        }
        
        if (stepNumber < 1 || stepNumber > funnel.getTotalSteps()) {
            throw new RuntimeException("步骤编号无效");
        }
        
        LambdaQueryWrapper<FunnelStep> existWrapper = new LambdaQueryWrapper<>();
        existWrapper.eq(FunnelStep::getFunnelId, funnelId)
                    .eq(FunnelStep::getUserId, userId)
                    .eq(FunnelStep::getStepNumber, stepNumber);
        FunnelStep existingStep = funnelStepMapper.selectOne(existWrapper);
        if (existingStep != null) {
            return existingStep;
        }
        
        FunnelStep step = new FunnelStep();
        step.setFunnelId(funnelId);
        step.setUserId(userId);
        step.setStepNumber(stepNumber);
        step.setStepName("Step " + stepNumber);
        step.setCompletedAt(LocalDateTime.now());
        step.setCreatedAt(LocalDateTime.now());
        
        funnelStepMapper.insert(step);
        return step;
    }

    @Override
    public FunnelStatisticsDTO getFunnelStatistics(Long funnelId, LocalDateTime startTime, LocalDateTime endTime) {
        ConversionFunnel funnel = conversionFunnelMapper.selectById(funnelId);
        if (funnel == null) {
            throw new RuntimeException("转化漏斗不存在");
        }
        
        FunnelStatisticsDTO statistics = new FunnelStatisticsDTO();
        statistics.setFunnelId(funnelId);
        statistics.setFunnelName(funnel.getFunnelName());
        statistics.setTotalSteps(funnel.getTotalSteps());
        
        LambdaQueryWrapper<FunnelStep> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FunnelStep::getFunnelId, funnelId);
        
        if (startTime != null) {
            wrapper.ge(FunnelStep::getCompletedAt, startTime);
        }
        if (endTime != null) {
            wrapper.le(FunnelStep::getCompletedAt, endTime);
        }
        
        List<FunnelStep> allSteps = funnelStepMapper.selectList(wrapper);
        
        Set<Long> firstStepUsers = new HashSet<>();
        LambdaQueryWrapper<FunnelStep> firstStepWrapper = new LambdaQueryWrapper<>();
        firstStepWrapper.eq(FunnelStep::getFunnelId, funnelId)
                       .eq(FunnelStep::getStepNumber, 1);
        if (startTime != null) {
            firstStepWrapper.ge(FunnelStep::getCompletedAt, startTime);
        }
        if (endTime != null) {
            firstStepWrapper.le(FunnelStep::getCompletedAt, endTime);
        }
        List<FunnelStep> firstSteps = funnelStepMapper.selectList(firstStepWrapper);
        firstStepUsers = firstSteps.stream()
                                   .map(FunnelStep::getUserId)
                                   .collect(Collectors.toSet());
        
        statistics.setTotalUsers((long) firstStepUsers.size());
        
        List<FunnelStatisticsDTO.StepStatistics> stepStatisticsList = new ArrayList<>();
        
        for (int i = 1; i <= funnel.getTotalSteps(); i++) {
            final int stepNum = i;
            
            Set<Long> currentStepUsers = new HashSet<>();
            for (FunnelStep step : allSteps) {
                if (step.getStepNumber().equals(stepNum)) {
                    currentStepUsers.add(step.getUserId());
                }
            }
            
            FunnelStatisticsDTO.StepStatistics stepStats = new FunnelStatisticsDTO.StepStatistics();
            stepStats.setStepNumber(stepNum);
            stepStats.setStepName("Step " + stepNum);
            stepStats.setUserCount((long) currentStepUsers.size());
            
            if (!firstStepUsers.isEmpty()) {
                double conversionRate = (double) currentStepUsers.size() / firstStepUsers.size() * 100;
                stepStats.setConversionRate(Math.round(conversionRate * 100.0) / 100.0);
            } else {
                stepStats.setConversionRate(0.0);
            }
            
            if (i > 1) {
                FunnelStatisticsDTO.StepStatistics prevStepStats = stepStatisticsList.get(i - 2);
                if (prevStepStats.getUserCount() > 0) {
                    double dropOffRate = (double) (prevStepStats.getUserCount() - currentStepUsers.size()) 
                                        / prevStepStats.getUserCount() * 100;
                    stepStats.setDropOffRate(Math.round(dropOffRate * 100.0) / 100.0);
                } else {
                    stepStats.setDropOffRate(0.0);
                }
            } else {
                stepStats.setDropOffRate(0.0);
            }
            
            stepStatisticsList.add(stepStats);
        }
        
        statistics.setStepStatistics(stepStatisticsList);
        return statistics;
    }

    @Override
    public ConversionFunnel getFunnelById(Long funnelId) {
        return conversionFunnelMapper.selectById(funnelId);
    }

    @Override
    public List<ConversionFunnel> getAllFunnels() {
        LambdaQueryWrapper<ConversionFunnel> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ConversionFunnel::getStatus, "active")
               .orderByDesc(ConversionFunnel::getCreatedAt);
        return conversionFunnelMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public void deleteFunnel(Long funnelId) {
        ConversionFunnel funnel = conversionFunnelMapper.selectById(funnelId);
        if (funnel == null) {
            throw new RuntimeException("转化漏斗不存在");
        }
        
        funnel.setStatus("deleted");
        funnel.setUpdatedAt(LocalDateTime.now());
        conversionFunnelMapper.updateById(funnel);
    }

    @Override
    public List<FunnelStep> getUserFunnelProgress(Long funnelId, Long userId) {
        LambdaQueryWrapper<FunnelStep> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(FunnelStep::getFunnelId, funnelId)
               .eq(FunnelStep::getUserId, userId)
               .orderByAsc(FunnelStep::getStepNumber);
        return funnelStepMapper.selectList(wrapper);
    }
}
