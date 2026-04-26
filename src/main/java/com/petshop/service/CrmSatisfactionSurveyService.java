package com.petshop.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.CrmSatisfactionSurvey;
import com.petshop.entity.CrmSurveyResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface CrmSatisfactionSurveyService {

    CrmSatisfactionSurvey getById(Integer id);

    List<CrmSatisfactionSurvey> list();

    Page<CrmSatisfactionSurvey> page(int current, int size);

    CrmSatisfactionSurvey create(CrmSatisfactionSurvey survey);

    CrmSatisfactionSurvey update(CrmSatisfactionSurvey survey);

    boolean deleteById(Integer id);

    boolean deleteBatch(List<Integer> ids);

    CrmSatisfactionSurvey publishSurvey(Integer id);

    CrmSatisfactionSurvey pauseSurvey(Integer id);

    CrmSatisfactionSurvey closeSurvey(Integer id);

    List<CrmSatisfactionSurvey> listByStatus(String status);

    List<CrmSatisfactionSurvey> listByDateRange(LocalDate startDate, LocalDate endDate);

    CrmSurveyResponse submitResponse(CrmSurveyResponse response);

    CrmSurveyResponse getResponseById(Integer id);

    List<CrmSurveyResponse> listResponsesBySurveyId(Integer surveyId);

    List<CrmSurveyResponse> listResponsesByUserId(Integer userId);

    Map<String, Object> getSurveyStatistics(Integer surveyId);

    Double getAverageScoreByStaff(Integer staffId);

    List<CrmSatisfactionSurvey> listByRelatedEntity(String relatedType, Integer relatedId);

    boolean isUserCompletedSurvey(Integer surveyId, Integer userId);
}
