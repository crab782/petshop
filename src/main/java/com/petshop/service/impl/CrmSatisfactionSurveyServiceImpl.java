package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.CrmSatisfactionSurvey;
import com.petshop.entity.CrmSurveyResponse;
import com.petshop.mapper.CrmSatisfactionSurveyMapper;
import com.petshop.mapper.CrmSurveyResponseMapper;
import com.petshop.service.CrmSatisfactionSurveyService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;

@Slf4j
@Service
public class CrmSatisfactionSurveyServiceImpl implements CrmSatisfactionSurveyService {

    @Autowired
    private CrmSatisfactionSurveyMapper surveyMapper;

    @Autowired
    private CrmSurveyResponseMapper responseMapper;

    @Override
    public CrmSatisfactionSurvey getById(Integer id) {
        return surveyMapper.selectById(id);
    }

    @Override
    public List<CrmSatisfactionSurvey> list() {
        return surveyMapper.selectList(null);
    }

    @Override
    public Page<CrmSatisfactionSurvey> page(int current, int size) {
        Page<CrmSatisfactionSurvey> page = new Page<>(current, size);
        return surveyMapper.selectPage(page, new LambdaQueryWrapper<CrmSatisfactionSurvey>()
                .orderByDesc(CrmSatisfactionSurvey::getCreatedAt));
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey create(CrmSatisfactionSurvey survey) {
        survey.setStatus("draft");
        survey.setCreatedAt(LocalDateTime.now());
        surveyMapper.insert(survey);
        log.info("创建满意度调查：{}", survey.getSurveyTitle());
        return survey;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey update(CrmSatisfactionSurvey survey) {
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        log.info("更新满意度调查：{}", survey.getId());
        return survey;
    }

    @Override
    @Transactional
    public boolean deleteById(Integer id) {
        int rows = surveyMapper.deleteById(id);
        log.info("删除满意度调查：{}", id);
        return rows > 0;
    }

    @Override
    @Transactional
    public boolean deleteBatch(List<Integer> ids) {
        int rows = surveyMapper.deleteBatchIds(ids);
        log.info("批量删除满意度调查：{} 条", ids.size());
        return rows > 0;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey publishSurvey(Integer id) {
        CrmSatisfactionSurvey survey = getById(id);
        if (survey == null) {
            throw new RuntimeException("调查不存在");
        }
        if (!"draft".equals(survey.getStatus())) {
            throw new RuntimeException("只有草稿状态的调查可以发布");
        }
        
        survey.setStatus("published");
        survey.setStartDate(LocalDate.now());
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        
        log.info("发布满意度调查：{}", survey.getSurveyTitle());
        return survey;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey pauseSurvey(Integer id) {
        CrmSatisfactionSurvey survey = getById(id);
        if (survey == null) {
            throw new RuntimeException("调查不存在");
        }
        if (!"published".equals(survey.getStatus())) {
            throw new RuntimeException("只有已发布的调查可以暂停");
        }
        
        survey.setStatus("paused");
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        
        log.info("暂停满意度调查：{}", survey.getSurveyTitle());
        return survey;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey closeSurvey(Integer id) {
        CrmSatisfactionSurvey survey = getById(id);
        if (survey == null) {
            throw new RuntimeException("调查不存在");
        }
        if (!"published".equals(survey.getStatus()) && !"paused".equals(survey.getStatus())) {
            throw new RuntimeException("只有已发布或暂停的调查可以关闭");
        }
        
        survey.setStatus("closed");
        survey.setEndDate(LocalDate.now());
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        
        log.info("关闭满意度调查：{}", survey.getSurveyTitle());
        return survey;
    }

    @Override
    public List<CrmSatisfactionSurvey> listByStatus(String status) {
        return surveyMapper.selectList(new LambdaQueryWrapper<CrmSatisfactionSurvey>()
                .eq(CrmSatisfactionSurvey::getStatus, status)
                .orderByDesc(CrmSatisfactionSurvey::getCreatedAt));
    }

    @Override
    public List<CrmSatisfactionSurvey> listByDateRange(LocalDate startDate, LocalDate endDate) {
        return surveyMapper.selectList(new LambdaQueryWrapper<CrmSatisfactionSurvey>()
                .ge(CrmSatisfactionSurvey::getCreatedAt, startDate.atStartOfDay())
                .le(CrmSatisfactionSurvey::getCreatedAt, endDate.atTime(LocalTime.MAX))
                .orderByDesc(CrmSatisfactionSurvey::getCreatedAt));
    }

    @Override
    @Transactional
    public CrmSurveyResponse submitResponse(CrmSurveyResponse response) {
        response.setCreatedAt(LocalDateTime.now());
        response.setUpdatedAt(LocalDateTime.now());
        
        if (response.getCompleted() == null) {
            response.setCompleted(true);
        }
        
        responseMapper.insert(response);
        
        updateSurveyStatistics(response.getSurveyId());
        
        log.info("提交调查回复：surveyId={}, userId={}", response.getSurveyId(), response.getUserId());
        return response;
    }

    @Override
    public CrmSurveyResponse getResponseById(Integer id) {
        return responseMapper.selectById(id);
    }

    @Override
    public List<CrmSurveyResponse> listResponsesBySurveyId(Integer surveyId) {
        return responseMapper.selectList(new LambdaQueryWrapper<CrmSurveyResponse>()
                .eq(CrmSurveyResponse::getSurveyId, surveyId)
                .orderByDesc(CrmSurveyResponse::getCreatedAt));
    }

    @Override
    public List<CrmSurveyResponse> listResponsesByUserId(Integer userId) {
        return responseMapper.selectList(new LambdaQueryWrapper<CrmSurveyResponse>()
                .eq(CrmSurveyResponse::getUserId, userId)
                .orderByDesc(CrmSurveyResponse::getCreatedAt));
    }

    @Override
    public Map<String, Object> getSurveyStatistics(Integer surveyId) {
        Map<String, Object> stats = new HashMap<>();
        
        List<CrmSurveyResponse> responses = listResponsesBySurveyId(surveyId);
        
        long totalResponses = responses.size();
        long completedResponses = responses.stream()
                .filter(r -> r.getCompleted() != null && r.getCompleted())
                .count();
        
        double avgRating = responses.stream()
                .filter(r -> r.getOverallRating() != null)
                .mapToInt(CrmSurveyResponse::getOverallRating)
                .average()
                .orElse(0.0);
        
        Map<Integer, Long> ratingDistribution = responses.stream()
                .filter(r -> r.getOverallRating() != null)
                .collect(java.util.stream.Collectors.groupingBy(
                        CrmSurveyResponse::getOverallRating,
                        java.util.stream.Collectors.counting()));
        
        stats.put("totalResponses", totalResponses);
        stats.put("completedResponses", completedResponses);
        stats.put("completionRate", totalResponses > 0 ? (double) completedResponses / totalResponses : 0.0);
        stats.put("averageRating", avgRating);
        stats.put("ratingDistribution", ratingDistribution);
        
        CrmSatisfactionSurvey survey = getById(surveyId);
        if (survey != null) {
            survey.setTotalResponses((int) totalResponses);
            survey.setAverageRating(avgRating);
            update(survey);
        }
        
        return stats;
    }

    @Override
    public Double getAverageScoreByStaff(Integer staffId) {
        return surveyMapper.getAverageScoreByStaff(staffId);
    }

    @Override
    public List<CrmSatisfactionSurvey> listByRelatedEntity(String relatedType, Integer relatedId) {
        return surveyMapper.selectList(new LambdaQueryWrapper<CrmSatisfactionSurvey>()
                .eq(CrmSatisfactionSurvey::getRelatedType, relatedType)
                .eq(CrmSatisfactionSurvey::getRelatedId, relatedId)
                .orderByDesc(CrmSatisfactionSurvey::getCreatedAt));
    }

    @Override
    public boolean isUserCompletedSurvey(Integer surveyId, Integer userId) {
        Long count = responseMapper.selectCount(new LambdaQueryWrapper<CrmSurveyResponse>()
                .eq(CrmSurveyResponse::getSurveyId, surveyId)
                .eq(CrmSurveyResponse::getUserId, userId)
                .eq(CrmSurveyResponse::getCompleted, true));
        return count > 0;
    }

    private void updateSurveyStatistics(Integer surveyId) {
        Map<String, Object> stats = getSurveyStatistics(surveyId);
        if (stats != null) {
            CrmSatisfactionSurvey survey = getById(surveyId);
            if (survey != null) {
                survey.setTotalResponses((Integer) stats.get("totalResponses"));
                survey.setAverageRating((Double) stats.get("averageRating"));
                surveyMapper.updateById(survey);
            }
        }
    }
}
