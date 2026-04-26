package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.PlatformSatisfactionSurvey;
import com.petshop.entity.PlatformSurveyResponse;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface PlatformSatisfactionSurveyService {

    PlatformSatisfactionSurvey getById(Integer id);

    List<PlatformSatisfactionSurvey> list();

    Page<PlatformSatisfactionSurvey> page(int current, int size);

    PlatformSatisfactionSurvey create(PlatformSatisfactionSurvey survey);

    PlatformSatisfactionSurvey update(PlatformSatisfactionSurvey survey);

    boolean deleteById(Integer id);

    boolean deleteBatch(List<Integer> ids);

    PlatformSatisfactionSurvey publishSurvey(Integer id);

    PlatformSatisfactionSurvey pauseSurvey(Integer id);

    PlatformSatisfactionSurvey closeSurvey(Integer id);

    List<PlatformSatisfactionSurvey> listByStatus(String status);

    List<PlatformSatisfactionSurvey> listByType(String surveyType);

    List<PlatformSatisfactionSurvey> listByDateRange(LocalDateTime startTime, LocalDateTime endTime);

    PlatformSurveyResponse submitResponse(PlatformSurveyResponse response);

    PlatformSurveyResponse getResponseById(Integer id);

    List<PlatformSurveyResponse> listResponsesBySurveyId(Integer surveyId);

    List<PlatformSurveyResponse> listResponsesByUserId(Integer userId);

    List<PlatformSurveyResponse> listResponsesByAppointmentId(Integer appointmentId);

    List<PlatformSurveyResponse> listResponsesByProductOrderId(Integer productOrderId);

    Map<String, Object> getSurveyStatistics(Integer surveyId);

    boolean isUserCompletedSurvey(Integer surveyId, Integer userId);

    boolean canUserParticipate(Integer surveyId, Integer userId);

    void awardReward(Integer responseId);

    List<PlatformSatisfactionSurvey> listActiveSurveys();

    List<PlatformSatisfactionSurvey> listByTriggerCondition(String triggerType);
}
