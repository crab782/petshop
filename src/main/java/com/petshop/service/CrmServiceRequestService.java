package com.petshop.service;

import com.petshop.entity.CrmServiceRequest;
import com.petshop.entity.CrmSatisfactionSurvey;
import com.petshop.entity.CrmSurveyResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface CrmServiceRequestService {

    CrmServiceRequest getServiceRequestById(Integer id);

    List<CrmServiceRequest> getAllServiceRequests();

    org.springframework.data.domain.Page<CrmServiceRequest> getServiceRequests(Pageable pageable);

    org.springframework.data.domain.Page<CrmServiceRequest> searchServiceRequests(String keyword, String type, String status, String priority, Pageable pageable);

    CrmServiceRequest createServiceRequest(CrmServiceRequest request);

    CrmServiceRequest updateServiceRequest(CrmServiceRequest request);

    void deleteServiceRequest(Integer id);

    void batchDeleteServiceRequests(List<Integer> ids);

    CrmServiceRequest assignRequest(Integer requestId, Integer adminId);

    CrmServiceRequest respondToRequest(Integer requestId, String response);

    CrmServiceRequest resolveRequest(Integer requestId, String solution);

    CrmServiceRequest closeRequest(Integer requestId);

    List<CrmServiceRequest> getRequestsByCustomerId(Integer customerId);

    List<CrmServiceRequest> getRequestsByUserId(Integer userId);

    List<CrmServiceRequest> getRequestsByHandlerId(Integer handlerId);

    List<CrmServiceRequest> getPendingRequests();

    CrmServiceRequest updateRequestPriority(Integer requestId, String priority);

    CrmSatisfactionSurvey createSurvey(CrmSatisfactionSurvey survey);

    CrmSatisfactionSurvey getSurveyById(Integer id);

    List<CrmSatisfactionSurvey> getAllSurveys();

    CrmSurveyResponse submitSurveyResponse(CrmSurveyResponse response);

    List<CrmSurveyResponse> getSurveyResponses(Integer surveyId);

    Map<String, Object> getSurveyStatistics(Integer surveyId);

    Map<String, Object> getServiceRequestStatistics();

    Map<String, Object> getHandlerPerformance(Integer handlerId);

    List<CrmServiceRequest> getOverdueRequests();

    CrmServiceRequest escalateRequest(Integer requestId, String reason);

    void autoAssignRequests();

    void autoCloseResolvedRequests();

    Map<String, Object> getSatisfactionAnalysis();
}
