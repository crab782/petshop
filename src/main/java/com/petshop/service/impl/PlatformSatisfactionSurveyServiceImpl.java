package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.PlatformSatisfactionSurvey;
import com.petshop.entity.PlatformSurveyResponse;
import com.petshop.mapper.PlatformSatisfactionSurveyMapper;
import com.petshop.mapper.PlatformSurveyResponseMapper;
import com.petshop.service.PlatformSatisfactionSurveyService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PlatformSatisfactionSurveyServiceImpl implements PlatformSatisfactionSurveyService {

    @Autowired
    private PlatformSatisfactionSurveyMapper surveyMapper;

    @Autowired
    private PlatformSurveyResponseMapper responseMapper;

    @Override
    public PlatformSatisfactionSurvey getById(Integer id) {
        return surveyMapper.selectById(id);
    }

    @Override
    public List<PlatformSatisfactionSurvey> list() {
        return surveyMapper.selectList(null);
    }

    @Override
    public Page<PlatformSatisfactionSurvey> page(int current, int size) {
        Page<PlatformSatisfactionSurvey> page = new Page<>(current, size);
        return surveyMapper.selectPage(page, new LambdaQueryWrapper<PlatformSatisfactionSurvey>()
                .orderByDesc(PlatformSatisfactionSurvey::getCreatedAt));
    }

    @Override
    @Transactional
    public PlatformSatisfactionSurvey create(PlatformSatisfactionSurvey survey) {
        survey.setStatus("draft");
        survey.setCreatedAt(LocalDateTime.now());
        surveyMapper.insert(survey);
        log.info("创建平台满意度调查：{}", survey.getSurveyName());
        return survey;
    }

    @Override
    @Transactional
    public PlatformSatisfactionSurvey update(PlatformSatisfactionSurvey survey) {
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        log.info("更新平台满意度调查：{}", survey.getId());
        return survey;
    }

    @Override
    @Transactional
    public boolean deleteById(Integer id) {
        int rows = surveyMapper.deleteById(id);
        log.info("删除平台满意度调查：{}", id);
        return rows > 0;
    }

    @Override
    @Transactional
    public boolean deleteBatch(List<Integer> ids) {
        int rows = surveyMapper.deleteBatchIds(ids);
        log.info("批量删除平台满意度调查：{} 条", ids.size());
        return rows > 0;
    }

    @Override
    @Transactional
    public PlatformSatisfactionSurvey publishSurvey(Integer id) {
        PlatformSatisfactionSurvey survey = getById(id);
        if (survey == null) {
            throw new RuntimeException("调查不存在");
        }
        if (!"draft".equals(survey.getStatus())) {
            throw new RuntimeException("只有草稿状态的调查可以发布");
        }
        
        survey.setStatus("active");
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        
        log.info("发布平台满意度调查：{}", survey.getSurveyName());
        return survey;
    }

    @Override
    @Transactional
    public PlatformSatisfactionSurvey pauseSurvey(Integer id) {
        PlatformSatisfactionSurvey survey = getById(id);
        if (survey == null) {
            throw new RuntimeException("调查不存在");
        }
        if (!"active".equals(survey.getStatus())) {
            throw new RuntimeException("只有进行中的调查可以暂停");
        }
        
        survey.setStatus("paused");
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        
        log.info("暂停平台满意度调查：{}", survey.getSurveyName());
        return survey;
    }

    @Override
    @Transactional
    public PlatformSatisfactionSurvey closeSurvey(Integer id) {
        PlatformSatisfactionSurvey survey = getById(id);
        if (survey == null) {
            throw new RuntimeException("调查不存在");
        }
        if (!"active".equals(survey.getStatus()) && !"paused".equals(survey.getStatus())) {
            throw new RuntimeException("只有进行中或暂停的调查可以关闭");
        }
        
        survey.setStatus("closed");
        survey.setEndTime(LocalDateTime.now());
        survey.setUpdatedAt(LocalDateTime.now());
        surveyMapper.updateById(survey);
        
        log.info("关闭平台满意度调查：{}", survey.getSurveyName());
        return survey;
    }

    @Override
    public List<PlatformSatisfactionSurvey> listByStatus(String status) {
        return surveyMapper.selectList(new LambdaQueryWrapper<PlatformSatisfactionSurvey>()
                .eq(PlatformSatisfactionSurvey::getStatus, status)
                .orderByDesc(PlatformSatisfactionSurvey::getCreatedAt));
    }

    @Override
    public List<PlatformSatisfactionSurvey> listByType(String surveyType) {
        return surveyMapper.selectList(new LambdaQueryWrapper<PlatformSatisfactionSurvey>()
                .eq(PlatformSatisfactionSurvey::getSurveyType, surveyType)
                .orderByDesc(PlatformSatisfactionSurvey::getCreatedAt));
    }

    @Override
    public List<PlatformSatisfactionSurvey> listByDateRange(LocalDateTime startTime, LocalDateTime endTime) {
        return surveyMapper.selectList(new LambdaQueryWrapper<PlatformSatisfactionSurvey>()
                .ge(PlatformSatisfactionSurvey::getCreatedAt, startTime)
                .le(PlatformSatisfactionSurvey::getCreatedAt, endTime)
                .orderByDesc(PlatformSatisfactionSurvey::getCreatedAt));
    }

    @Override
    @Transactional
    public PlatformSurveyResponse submitResponse(PlatformSurveyResponse response) {
        response.setCreatedAt(LocalDateTime.now());
        
        if (response.getIsAnonymous() == null) {
            response.setIsAnonymous(false);
        }
        
        responseMapper.insert(response);
        
        updateSurveyStatistics(response.getSurveyId());
        
        log.info("提交平台调查回复：surveyId={}, userId={}", response.getSurveyId(), response.getUserId());
        
        if (shouldAwardReward(response.getSurveyId())) {
            awardReward(response.getId());
        }
        
        return response;
    }

    @Override
    public PlatformSurveyResponse getResponseById(Integer id) {
        return responseMapper.selectById(id);
    }

    @Override
    public List<PlatformSurveyResponse> listResponsesBySurveyId(Integer surveyId) {
        return responseMapper.selectList(new LambdaQueryWrapper<PlatformSurveyResponse>()
                .eq(PlatformSurveyResponse::getSurveyId, surveyId)
                .orderByDesc(PlatformSurveyResponse::getCreatedAt));
    }

    @Override
    public List<PlatformSurveyResponse> listResponsesByUserId(Integer userId) {
        return responseMapper.selectList(new LambdaQueryWrapper<PlatformSurveyResponse>()
                .eq(PlatformSurveyResponse::getUserId, userId)
                .orderByDesc(PlatformSurveyResponse::getCreatedAt));
    }

    @Override
    public List<PlatformSurveyResponse> listResponsesByAppointmentId(Integer appointmentId) {
        return responseMapper.selectList(new LambdaQueryWrapper<PlatformSurveyResponse>()
                .eq(PlatformSurveyResponse::getAppointmentId, appointmentId));
    }

    @Override
    public List<PlatformSurveyResponse> listResponsesByProductOrderId(Integer productOrderId) {
        return responseMapper.selectList(new LambdaQueryWrapper<PlatformSurveyResponse>()
                .eq(PlatformSurveyResponse::getProductOrderId, productOrderId));
    }

    @Override
    public Map<String, Object> getSurveyStatistics(Integer surveyId) {
        Map<String, Object> stats = new HashMap<>();
        
        List<PlatformSurveyResponse> responses = listResponsesBySurveyId(surveyId);
        
        long totalResponses = responses.size();
        
        double avgScore = responses.stream()
                .filter(r -> r.getOverallScore() != null)
                .mapToDouble(r -> r.getOverallScore().doubleValue())
                .average()
                .orElse(0.0);
        
        Map<String, Long> satisfactionDistribution = responses.stream()
                .filter(r -> r.getSatisfactionLevel() != null)
                .collect(Collectors.groupingBy(
                        PlatformSurveyResponse::getSatisfactionLevel,
                        Collectors.counting()));
        
        long anonymousCount = responses.stream()
                .filter(r -> r.getIsAnonymous() != null && r.getIsAnonymous())
                .count();
        
        long rewardedCount = responses.stream()
                .filter(r -> (r.getRewardPointsAwarded() != null && r.getRewardPointsAwarded()) ||
                           (r.getRewardCouponAwarded() != null && r.getRewardCouponAwarded()))
                .count();
        
        stats.put("totalResponses", totalResponses);
        stats.put("averageScore", avgScore);
        stats.put("satisfactionDistribution", satisfactionDistribution);
        stats.put("anonymousCount", anonymousCount);
        stats.put("rewardedCount", rewardedCount);
        
        PlatformSatisfactionSurvey survey = getById(surveyId);
        if (survey != null) {
            survey.setTotalResponses((int) totalResponses);
            survey.setAvgScore(BigDecimal.valueOf(avgScore));
            update(survey);
        }
        
        return stats;
    }

    @Override
    public boolean isUserCompletedSurvey(Integer surveyId, Integer userId) {
        Long count = responseMapper.selectCount(new LambdaQueryWrapper<PlatformSurveyResponse>()
                .eq(PlatformSurveyResponse::getSurveyId, surveyId)
                .eq(PlatformSurveyResponse::getUserId, userId));
        return count > 0;
    }

    @Override
    public boolean canUserParticipate(Integer surveyId, Integer userId) {
        PlatformSatisfactionSurvey survey = getById(surveyId);
        if (survey == null) {
            return false;
        }
        
        if (!"active".equals(survey.getStatus())) {
            return false;
        }
        
        LocalDateTime now = LocalDateTime.now();
        if (survey.getStartTime() != null && now.isBefore(survey.getStartTime())) {
            return false;
        }
        if (survey.getEndTime() != null && now.isAfter(survey.getEndTime())) {
            return false;
        }
        
        if (survey.getMaxResponses() != null && survey.getTotalResponses() != null &&
            survey.getTotalResponses() >= survey.getMaxResponses()) {
            return false;
        }
        
        if (isUserCompletedSurvey(surveyId, userId)) {
            return false;
        }
        
        return true;
    }

    @Override
    @Transactional
    public void awardReward(Integer responseId) {
        PlatformSurveyResponse response = getResponseById(responseId);
        if (response == null) {
            throw new RuntimeException("调查回复不存在");
        }
        
        if (response.getRewardPointsAwarded() != null && response.getRewardPointsAwarded()) {
            log.info("奖励已发放：responseId={}", responseId);
            return;
        }
        
        PlatformSatisfactionSurvey survey = getById(response.getSurveyId());
        if (survey == null) {
            throw new RuntimeException("调查不存在");
        }
        
        if (survey.getRewardPoints() != null && survey.getRewardPoints() > 0) {
            response.setRewardPointsAwarded(true);
            responseMapper.updateById(response);
            log.info("发放积分奖励：userId={}, points={}", response.getUserId(), survey.getRewardPoints());
        }
        
        if (survey.getRewardCouponId() != null) {
            response.setRewardCouponAwarded(true);
            responseMapper.updateById(response);
            log.info("发放优惠券奖励：userId={}, couponId={}", response.getUserId(), survey.getRewardCouponId());
        }
    }

    @Override
    public List<PlatformSatisfactionSurvey> listActiveSurveys() {
        LocalDateTime now = LocalDateTime.now();
        return surveyMapper.selectList(new LambdaQueryWrapper<PlatformSatisfactionSurvey>()
                .eq(PlatformSatisfactionSurvey::getStatus, "active")
                .and(wrapper -> wrapper
                    .isNull(PlatformSatisfactionSurvey::getStartTime)
                    .or(w -> w.ge(PlatformSatisfactionSurvey::getStartTime, now))
                )
                .and(wrapper -> wrapper
                    .isNull(PlatformSatisfactionSurvey::getEndTime)
                    .or(w -> w.le(PlatformSatisfactionSurvey::getEndTime, now))
                )
                .orderByDesc(PlatformSatisfactionSurvey::getCreatedAt));
    }

    @Override
    public List<PlatformSatisfactionSurvey> listByTriggerCondition(String triggerType) {
        return surveyMapper.selectList(new LambdaQueryWrapper<PlatformSatisfactionSurvey>()
                .eq(PlatformSatisfactionSurvey::getTriggerType, triggerType)
                .eq(PlatformSatisfactionSurvey::getStatus, "active")
                .orderByDesc(PlatformSatisfactionSurvey::getCreatedAt));
    }

    private void updateSurveyStatistics(Integer surveyId) {
        Map<String, Object> stats = getSurveyStatistics(surveyId);
        if (stats != null) {
            PlatformSatisfactionSurvey survey = getById(surveyId);
            if (survey != null) {
                survey.setTotalResponses((Integer) stats.get("totalResponses"));
                survey.setAvgScore(BigDecimal.valueOf((Double) stats.get("averageScore")));
                surveyMapper.updateById(survey);
            }
        }
    }

    private boolean shouldAwardReward(Integer surveyId) {
        PlatformSatisfactionSurvey survey = getById(surveyId);
        return survey != null && (survey.getRewardPoints() != null || survey.getRewardCouponId() != null);
    }
}
