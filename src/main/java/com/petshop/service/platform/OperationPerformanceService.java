package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.OperationPerformanceEvaluateRequest;
import com.petshop.entity.OperationPerformance;
import com.petshop.entity.OperationUser;
import com.petshop.mapper.OperationPerformanceMapper;
import com.petshop.mapper.OperationUserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OperationPerformanceService {

    @Autowired
    private OperationPerformanceMapper operationPerformanceMapper;

    @Autowired
    private OperationUserMapper operationUserMapper;

    public Page<OperationPerformance> getPerformances(Integer userId, String assessmentMonth, 
                                                       String status, int page, int pageSize) {
        Page<OperationPerformance> performancePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationPerformance> wrapper = new LambdaQueryWrapper<>();
        
        if (userId != null) {
            wrapper.eq(OperationPerformance::getUserId, userId);
        }
        
        if (assessmentMonth != null && !assessmentMonth.trim().isEmpty()) {
            wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth);
        }
        
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(OperationPerformance::getStatus, status);
        }
        
        wrapper.orderByDesc(OperationPerformance::getAssessmentMonth);
        wrapper.orderByDesc(OperationPerformance::getId);
        return operationPerformanceMapper.selectPage(performancePage, wrapper);
    }

    public OperationPerformance findById(Integer id) {
        OperationPerformance performance = operationPerformanceMapper.selectById(id);
        if (performance != null) {
            OperationUser user = operationUserMapper.selectById(performance.getUserId());
            performance.setUser(user);
            
            if (performance.getAssessorId() != null) {
                OperationUser assessor = operationUserMapper.selectById(performance.getAssessorId());
                performance.setAssessor(assessor);
            }
        }
        return performance;
    }

    public OperationPerformance getByUserIdAndMonth(Integer userId, String assessmentMonth) {
        LambdaQueryWrapper<OperationPerformance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationPerformance::getUserId, userId);
        wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth);
        OperationPerformance performance = operationPerformanceMapper.selectOne(wrapper);
        
        if (performance != null) {
            OperationUser user = operationUserMapper.selectById(performance.getUserId());
            performance.setUser(user);
            
            if (performance.getAssessorId() != null) {
                OperationUser assessor = operationUserMapper.selectById(performance.getAssessorId());
                performance.setAssessor(assessor);
            }
        }
        return performance;
    }

    @Transactional
    public OperationPerformance evaluate(OperationPerformanceEvaluateRequest request, Integer assessorId) {
        OperationPerformance existing = getByUserIdAndMonth(request.getUserId(), request.getAssessmentMonth());
        
        if (existing != null) {
            throw new RuntimeException("该月份绩效考核已存在");
        }
        
        OperationPerformance performance = new OperationPerformance();
        performance.setUserId(request.getUserId());
        performance.setAssessmentMonth(request.getAssessmentMonth());
        performance.setKpiScore(request.getKpiScore());
        performance.setWorkAttitude(request.getWorkAttitude());
        performance.setWorkQuality(request.getWorkQuality());
        performance.setWorkEfficiency(request.getWorkEfficiency());
        performance.setTeamCooperation(request.getTeamCooperation());
        
        BigDecimal totalScore = request.getKpiScore()
                .add(request.getWorkAttitude())
                .add(request.getWorkQuality())
                .add(request.getWorkEfficiency())
                .add(request.getTeamCooperation());
        performance.setTotalScore(totalScore);
        
        performance.setAssessmentLevel(calculateLevel(totalScore));
        performance.setAssessorId(assessorId);
        performance.setAssessmentComment(request.getAssessmentComment());
        performance.setImprovementPlan(request.getImprovementPlan());
        performance.setStatus("submitted");
        performance.setCreatedAt(LocalDateTime.now());
        performance.setUpdatedAt(LocalDateTime.now());
        
        operationPerformanceMapper.insert(performance);
        return performance;
    }

    @Transactional
    public OperationPerformance approve(Integer id, String comment) {
        OperationPerformance performance = operationPerformanceMapper.selectById(id);
        if (performance == null) {
            throw new RuntimeException("绩效考核记录不存在");
        }
        
        performance.setStatus("approved");
        if (comment != null && !comment.trim().isEmpty()) {
            performance.setAssessmentComment(comment);
        }
        performance.setUpdatedAt(LocalDateTime.now());
        operationPerformanceMapper.updateById(performance);
        return performance;
    }

    @Transactional
    public OperationPerformance updateKpi(Integer userId, String assessmentMonth, 
                                          BigDecimal kpiScore, BigDecimal workAttitude,
                                          BigDecimal workQuality, BigDecimal workEfficiency,
                                          BigDecimal teamCooperation) {
        OperationPerformance performance = getByUserIdAndMonth(userId, assessmentMonth);
        if (performance == null) {
            throw new RuntimeException("绩效考核记录不存在");
        }
        
        performance.setKpiScore(kpiScore);
        performance.setWorkAttitude(workAttitude);
        performance.setWorkQuality(workQuality);
        performance.setWorkEfficiency(workEfficiency);
        performance.setTeamCooperation(teamCooperation);
        
        BigDecimal totalScore = kpiScore
                .add(workAttitude)
                .add(workQuality)
                .add(workEfficiency)
                .add(teamCooperation);
        performance.setTotalScore(totalScore);
        performance.setAssessmentLevel(calculateLevel(totalScore));
        
        performance.setUpdatedAt(LocalDateTime.now());
        operationPerformanceMapper.updateById(performance);
        return performance;
    }

    private String calculateLevel(BigDecimal totalScore) {
        if (totalScore.compareTo(new BigDecimal("450")) >= 0) {
            return "S";
        } else if (totalScore.compareTo(new BigDecimal("400")) >= 0) {
            return "A";
        } else if (totalScore.compareTo(new BigDecimal("350")) >= 0) {
            return "B";
        } else if (totalScore.compareTo(new BigDecimal("300")) >= 0) {
            return "C";
        } else {
            return "D";
        }
    }

    public List<OperationPerformance> getByUserId(Integer userId) {
        LambdaQueryWrapper<OperationPerformance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationPerformance::getUserId, userId);
        wrapper.orderByDesc(OperationPerformance::getAssessmentMonth);
        return operationPerformanceMapper.selectList(wrapper);
    }

    public PerformanceStats getStats(String assessmentMonth) {
        LambdaQueryWrapper<OperationPerformance> wrapper = new LambdaQueryWrapper<>();
        if (assessmentMonth != null && !assessmentMonth.trim().isEmpty()) {
            wrapper.eq(OperationPerformance::getAssessmentMonth, assessmentMonth);
        }
        
        List<OperationPerformance> performances = operationPerformanceMapper.selectList(wrapper);
        
        PerformanceStats stats = new PerformanceStats();
        stats.setTotalEmployees(performances.size());
        
        long sCount = performances.stream().filter(p -> "S".equals(p.getAssessmentLevel())).count();
        long aCount = performances.stream().filter(p -> "A".equals(p.getAssessmentLevel())).count();
        long bCount = performances.stream().filter(p -> "B".equals(p.getAssessmentLevel())).count();
        long cCount = performances.stream().filter(p -> "C".equals(p.getAssessmentLevel())).count();
        long dCount = performances.stream().filter(p -> "D".equals(p.getAssessmentLevel())).count();
        
        stats.setsCount((int) sCount);
        stats.setaCount((int) aCount);
        stats.setbCount((int) bCount);
        stats.setcCount((int) cCount);
        stats.setdCount((int) dCount);
        
        BigDecimal avgScore = performances.stream()
                .map(OperationPerformance::getTotalScore)
                .filter(score -> score != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        if (!performances.isEmpty()) {
            avgScore = avgScore.divide(BigDecimal.valueOf(performances.size()), 2, RoundingMode.HALF_UP);
        }
        stats.setAverageScore(avgScore);
        
        return stats;
    }

    @lombok.Data
    public static class PerformanceStats {
        private int totalEmployees;
        private int sCount;
        private int aCount;
        private int bCount;
        private int cCount;
        private int dCount;
        private BigDecimal averageScore;
        
        public void setsCount(int sCount) { this.sCount = sCount; }
        public void setaCount(int aCount) { this.aCount = aCount; }
        public void setbCount(int bCount) { this.bCount = bCount; }
        public void setcCount(int cCount) { this.cCount = cCount; }
        public void setdCount(int dCount) { this.dCount = dCount; }
    }
}
