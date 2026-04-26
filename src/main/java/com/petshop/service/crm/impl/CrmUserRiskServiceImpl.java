package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmUserRisk;
import com.petshop.mapper.crm.CrmUserRiskMapper;
import com.petshop.service.crm.CrmUserRiskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CrmUserRiskServiceImpl implements CrmUserRiskService {

    @Autowired
    private CrmUserRiskMapper crmUserRiskMapper;

    @Override
    public CrmUserRisk getRiskByUserId(Integer userId) {
        return crmUserRiskMapper.selectByUserId(userId);
    }

    @Override
    public List<CrmUserRisk> getRisksByRiskLevel(String riskLevel) {
        return crmUserRiskMapper.selectByRiskLevel(riskLevel);
    }

    @Override
    public List<CrmUserRisk> getRisksByWarningLevel(String warningLevel) {
        return crmUserRiskMapper.selectByWarningLevel(warningLevel);
    }

    @Override
    public List<CrmUserRisk> getChurnWarningUsers(Double threshold) {
        return crmUserRiskMapper.selectByChurnProbability(threshold);
    }

    @Override
    public Page<CrmUserRisk> getRisks(int page, int size, String riskLevel, String status) {
        Page<CrmUserRisk> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<CrmUserRisk> wrapper = new LambdaQueryWrapper<>();
        
        if (riskLevel != null && !riskLevel.isEmpty()) {
            wrapper.eq(CrmUserRisk::getRiskLevel, riskLevel);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmUserRisk::getStatus, status);
        }
        
        wrapper.orderByDesc(CrmUserRisk::getCreatedAt);
        
        return crmUserRiskMapper.selectPage(mpPage, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void recordViolation(Integer userId, String violationType, String description) {
        CrmUserRisk risk = crmUserRiskMapper.selectByUserId(userId);
        
        if (risk == null) {
            risk = new CrmUserRisk();
            risk.setUserId(userId);
            risk.setViolationCount(1);
            risk.setLastViolationTime(LocalDateTime.now());
            risk.setCreatedAt(LocalDateTime.now());
            risk.setUpdatedAt(LocalDateTime.now());
            risk.setStatus("active");
        } else {
            risk.setViolationCount(risk.getViolationCount() + 1);
            risk.setLastViolationTime(LocalDateTime.now());
            risk.setUpdatedAt(LocalDateTime.now());
        }
        
        risk.setRiskType("violation");
        risk.setRiskDescription(description);
        risk.setViolationType(violationType);
        
        if (risk.getViolationCount() >= 5) {
            risk.setRiskLevel("high");
            risk.setWarningLevel("critical");
        } else if (risk.getViolationCount() >= 3) {
            risk.setRiskLevel("medium");
            risk.setWarningLevel("warning");
        } else {
            risk.setRiskLevel("low");
            risk.setWarningLevel("normal");
        }
        
        if (risk.getId() == null) {
            crmUserRiskMapper.insert(risk);
        } else {
            crmUserRiskMapper.updateById(risk);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateRiskLevel(Integer userId, String riskLevel, String description) {
        CrmUserRisk risk = crmUserRiskMapper.selectByUserId(userId);
        
        if (risk == null) {
            risk = new CrmUserRisk();
            risk.setUserId(userId);
            risk.setRiskLevel(riskLevel);
            risk.setRiskDescription(description);
            risk.setCreatedAt(LocalDateTime.now());
            risk.setUpdatedAt(LocalDateTime.now());
            risk.setStatus("active");
            crmUserRiskMapper.insert(risk);
        } else {
            risk.setRiskLevel(riskLevel);
            risk.setRiskDescription(description);
            risk.setUpdatedAt(LocalDateTime.now());
            crmUserRiskMapper.updateById(risk);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateChurnProbability(Integer userId, Double probability, String reason) {
        CrmUserRisk risk = crmUserRiskMapper.selectByUserId(userId);
        
        if (risk == null) {
            risk = new CrmUserRisk();
            risk.setUserId(userId);
            risk.setChurnProbability(probability);
            risk.setChurnReason(reason);
            risk.setCreatedAt(LocalDateTime.now());
            risk.setUpdatedAt(LocalDateTime.now());
            risk.setStatus("active");
            
            if (probability >= 0.8) {
                risk.setWarningLevel("critical");
            } else if (probability >= 0.6) {
                risk.setWarningLevel("warning");
            } else {
                risk.setWarningLevel("normal");
            }
            
            crmUserRiskMapper.insert(risk);
        } else {
            risk.setChurnProbability(probability);
            risk.setChurnReason(reason);
            risk.setUpdatedAt(LocalDateTime.now());
            
            if (probability >= 0.8) {
                risk.setWarningLevel("critical");
            } else if (probability >= 0.6) {
                risk.setWarningLevel("warning");
            } else {
                risk.setWarningLevel("normal");
            }
            
            crmUserRiskMapper.updateById(risk);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void markUserAsWarning(Integer userId, String warningLevel, String remark) {
        CrmUserRisk risk = crmUserRiskMapper.selectByUserId(userId);
        
        if (risk != null) {
            risk.setWarningLevel(warningLevel);
            risk.setRemark(remark);
            risk.setUpdatedAt(LocalDateTime.now());
            crmUserRiskMapper.updateById(risk);
        }
    }

    @Override
    public Map<String, Object> getRiskStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        LambdaQueryWrapper<CrmUserRisk> totalWrapper = new LambdaQueryWrapper<>();
        long totalCount = crmUserRiskMapper.selectCount(totalWrapper);
        stats.put("totalRiskUsers", totalCount);
        
        LambdaQueryWrapper<CrmUserRisk> highRiskWrapper = new LambdaQueryWrapper<>();
        highRiskWrapper.eq(CrmUserRisk::getRiskLevel, "high");
        long highRiskCount = crmUserRiskMapper.selectCount(highRiskWrapper);
        stats.put("highRiskCount", highRiskCount);
        
        LambdaQueryWrapper<CrmUserRisk> mediumRiskWrapper = new LambdaQueryWrapper<>();
        mediumRiskWrapper.eq(CrmUserRisk::getRiskLevel, "medium");
        long mediumRiskCount = crmUserRiskMapper.selectCount(mediumRiskWrapper);
        stats.put("mediumRiskCount", mediumRiskCount);
        
        LambdaQueryWrapper<CrmUserRisk> lowRiskWrapper = new LambdaQueryWrapper<>();
        lowRiskWrapper.eq(CrmUserRisk::getRiskLevel, "low");
        long lowRiskCount = crmUserRiskMapper.selectCount(lowRiskWrapper);
        stats.put("lowRiskCount", lowRiskCount);
        
        LambdaQueryWrapper<CrmUserRisk> criticalWrapper = new LambdaQueryWrapper<>();
        criticalWrapper.eq(CrmUserRisk::getWarningLevel, "critical");
        long criticalCount = crmUserRiskMapper.selectCount(criticalWrapper);
        stats.put("criticalWarningCount", criticalCount);
        
        return stats;
    }

    @Override
    public List<CrmUserRisk> getHighRiskUsers() {
        return crmUserRiskMapper.selectByRiskLevel("high");
    }
}
