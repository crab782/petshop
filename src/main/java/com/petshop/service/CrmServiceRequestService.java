package com.petshop.service;

import com.petshop.dto.ServiceRequestDTO;
import com.petshop.dto.SurveyStatsDTO;
import com.petshop.entity.CrmServiceRequest;
import com.petshop.entity.CrmSatisfactionSurvey;
import com.petshop.entity.CrmSurveyResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface CrmServiceRequestService {

    CrmServiceRequest getServiceRequestById(Integer id);

    ServiceRequestDTO getServiceRequestById(Integer id, Integer merchantId);

    List<CrmServiceRequest> getAllServiceRequests();

    org.springframework.data.domain.Page<CrmServiceRequest> getServiceRequests(Pageable pageable);

    Page<ServiceRequestDTO> getServiceRequests(Integer merchantId, String type, String status, Integer customerId, 
                                               LocalDate startDate, LocalDate endDate, Pageable pageable);

    org.springframework.data.domain.Page<CrmServiceRequest> searchServiceRequests(String keyword, String type, String status, String priority, Pageable pageable);

    CrmServiceRequest createServiceRequest(CrmServiceRequest request);

    CrmServiceRequest updateServiceRequest(CrmServiceRequest request);

    ServiceRequestDTO updateServiceRequest(Integer id, String status, String handlerId, String response, 
                                          String remark, Integer merchantId);

    void deleteServiceRequest(Integer id);

    void batchDeleteServiceRequests(List<Integer> ids);

    CrmServiceRequest assignRequest(Integer requestId, Integer adminId);

    ServiceRequestDTO assignServiceRequest(Integer id, String handlerId, String remark, Integer merchantId);

    CrmServiceRequest respondToRequest(Integer requestId, String response);

    CrmServiceRequest resolveRequest(Integer requestId, String solution);

    CrmServiceRequest closeRequest(Integer requestId);

    ServiceRequestDTO handleServiceRequest(Integer id, String response, String remark, Integer merchantId);

    ServiceRequestDTO closeServiceRequest(Integer id, String remark, Integer merchantId);

    List<CrmServiceRequest> getRequestsByCustomerId(Integer customerId);

    List<CrmServiceRequest> getRequestsByUserId(Integer userId);

    List<CrmServiceRequest> getRequestsByHandlerId(Integer handlerId);

    List<CrmServiceRequest> getPendingRequests();

    CrmServiceRequest updateRequestPriority(Integer requestId, String priority);

    CrmSatisfactionSurvey createSurvey(CrmSatisfactionSurvey survey);

    CrmSatisfactionSurvey createSurvey(String title, String description, String questions, String status, Integer merchantId);

    CrmSatisfactionSurvey getSurveyById(Integer id);

    CrmSatisfactionSurvey getSurveyById(Integer id, Integer merchantId);

    List<CrmSatisfactionSurvey> getAllSurveys();

    Page<CrmSatisfactionSurvey> getSurveys(Integer merchantId, String keyword, String status, Pageable pageable);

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

    CrmSatisfactionSurvey updateSurvey(Integer id, String title, String description, String questions, String status, Integer merchantId);

    SurveyStatsDTO getSurveyStats(Integer id, Integer merchantId);

    CrmSatisfactionSurvey publishSurvey(Integer id, Integer merchantId);

    CrmSatisfactionSurvey closeSurvey(Integer id, Integer merchantId);

    Map<String, Object> getServiceRequestStats(Integer merchantId, LocalDate startDate, LocalDate endDate);
}
