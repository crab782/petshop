package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ServiceRequestDTO;
import com.petshop.dto.SurveyStatsDTO;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.CrmServiceRequestService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmServiceRequestServiceImpl implements CrmServiceRequestService {

    private static final Logger logger = LoggerFactory.getLogger(CrmServiceRequestServiceImpl.class);

    @Resource
    private CrmServiceRequestMapper crmServiceRequestMapper;

    @Resource
    private CrmSatisfactionSurveyMapper crmSatisfactionSurveyMapper;

    @Resource
    private UserMapper userMapper;

    @Resource
    private CrmCustomerMapper crmCustomerMapper;

    @Resource
    private AdminMapper adminMapper;

    @Resource
    private AppointmentMapper appointmentMapper;

    @Resource
    private ReviewMapper reviewMapper;

    @Resource
    private CrmSurveyResponseMapper crmSurveyResponseMapper;

    @Override
    public CrmServiceRequest getServiceRequestById(Integer id) {
        CrmServiceRequest request = crmServiceRequestMapper.selectById(id);
        if (request != null) {
            loadRelatedData(request);
        }
        return request;
    }

    @Override
    public List<CrmServiceRequest> getAllServiceRequests() {
        return crmServiceRequestMapper.selectList(
            new LambdaQueryWrapper<CrmServiceRequest>()
                .orderByDesc(CrmServiceRequest::getCreatedAt)
        );
    }

    @Override
    public org.springframework.data.domain.Page<CrmServiceRequest> getServiceRequests(Pageable pageable) {
        Page<CrmServiceRequest> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmServiceRequest> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(CrmServiceRequest::getCreatedAt);
        
        Page<CrmServiceRequest> result = crmServiceRequestMapper.selectPage(page, wrapper);
        result.getRecords().forEach(this::loadRelatedData);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<CrmServiceRequest> searchServiceRequests(
            String keyword, String type, String status, String priority, Pageable pageable) {
        Page<CrmServiceRequest> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmServiceRequest> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmServiceRequest::getTitle, keyword)
                    .or().like(CrmServiceRequest::getContent, keyword));
        }
        
        if (type != null && !type.isEmpty()) {
            wrapper.eq(CrmServiceRequest::getRequestType, type);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmServiceRequest::getStatus, status);
        }
        
        if (priority != null && !priority.isEmpty()) {
            wrapper.eq(CrmServiceRequest::getPriority, priority);
        }
        
        wrapper.orderByDesc(CrmServiceRequest::getCreatedAt);
        
        Page<CrmServiceRequest> result = crmServiceRequestMapper.selectPage(page, wrapper);
        result.getRecords().forEach(this::loadRelatedData);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    @Transactional
    public CrmServiceRequest createServiceRequest(CrmServiceRequest request) {
        if (request.getRequestNo() == null || request.getRequestNo().isEmpty()) {
            request.setRequestNo(generateRequestNo());
        }
        
        if (request.getStatus() == null) {
            request.setStatus("pending");
        }
        
        if (request.getPriority() == null) {
            request.setPriority("medium");
        }
        
        request.setCreatedAt(LocalDateTime.now());
        crmServiceRequestMapper.insert(request);
        
        if (request.getCustomerId() != null && request.getUserId() == null) {
            CrmCustomer customer = crmCustomerMapper.selectById(request.getCustomerId());
            if (customer != null) {
                request.setUserId(customer.getUserId());
                crmServiceRequestMapper.updateById(request);
            }
        }
        
        return request;
    }

    @Override
    @Transactional
    public CrmServiceRequest updateServiceRequest(CrmServiceRequest request) {
        crmServiceRequestMapper.updateById(request);
        return getServiceRequestById(request.getId());
    }

    @Override
    @Transactional
    public void deleteServiceRequest(Integer id) {
        crmServiceRequestMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteServiceRequests(List<Integer> ids) {
        crmServiceRequestMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public CrmServiceRequest assignRequest(Integer requestId, Integer adminId) {
        CrmServiceRequest request = getServiceRequestById(requestId);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }

        request.setAssignedTo(adminId);
        request.setStatus("assigned");
        crmServiceRequestMapper.updateById(request);
        
        return request;
    }

    @Override
    @Transactional
    public CrmServiceRequest respondToRequest(Integer requestId, String response) {
        CrmServiceRequest request = getServiceRequestById(requestId);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }

        request.setSolution(response);
        request.setResponseTime(LocalDateTime.now());
        
        if ("pending".equals(request.getStatus())) {
            request.setStatus("in_progress");
        }
        
        crmServiceRequestMapper.updateById(request);
        
        return request;
    }

    @Override
    @Transactional
    public CrmServiceRequest resolveRequest(Integer requestId, String solution) {
        CrmServiceRequest request = getServiceRequestById(requestId);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }

        request.setSolution(solution);
        request.setResolvedTime(LocalDateTime.now());
        request.setStatus("resolved");
        crmServiceRequestMapper.updateById(request);
        
        return request;
    }

    @Override
    @Transactional
    public CrmServiceRequest closeRequest(Integer requestId) {
        CrmServiceRequest request = getServiceRequestById(requestId);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }

        request.setStatus("closed");
        crmServiceRequestMapper.updateById(request);
        
        return request;
    }

    @Override
    public List<CrmServiceRequest> getRequestsByCustomerId(Integer customerId) {
        return crmServiceRequestMapper.selectByCustomerId(customerId);
    }

    @Override
    public List<CrmServiceRequest> getRequestsByUserId(Integer userId) {
        List<CrmServiceRequest> requests = crmServiceRequestMapper.selectList(
            new LambdaQueryWrapper<CrmServiceRequest>()
                .eq(CrmServiceRequest::getUserId, userId)
                .orderByDesc(CrmServiceRequest::getCreatedAt)
        );
        requests.forEach(this::loadRelatedData);
        return requests;
    }

    @Override
    public List<CrmServiceRequest> getRequestsByHandlerId(Integer handlerId) {
        return crmServiceRequestMapper.selectByHandlerId(handlerId);
    }

    @Override
    public List<CrmServiceRequest> getPendingRequests() {
        return crmServiceRequestMapper.selectByStatus("pending");
    }

    @Override
    @Transactional
    public CrmServiceRequest updateRequestPriority(Integer requestId, String priority) {
        CrmServiceRequest request = getServiceRequestById(requestId);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }

        request.setPriority(priority);
        crmServiceRequestMapper.updateById(request);
        
        return request;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey createSurvey(CrmSatisfactionSurvey survey) {
        survey.setCreatedAt(LocalDateTime.now());
        crmSatisfactionSurveyMapper.insert(survey);
        return survey;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey createSurvey(String title, String description, String questions, String status, Integer merchantId) {
        CrmSatisfactionSurvey survey = new CrmSatisfactionSurvey();
        survey.setSurveyTitle(title);
        survey.setSurveyDescription(description);
        survey.setQuestions(questions);
        survey.setStatus(status);
        survey.setCreatedBy(merchantId);
        survey.setCreatedAt(LocalDateTime.now());
        crmSatisfactionSurveyMapper.insert(survey);
        return survey;
    }

    @Override
    public CrmSatisfactionSurvey getSurveyById(Integer id) {
        return crmSatisfactionSurveyMapper.selectById(id);
    }

    @Override
    public CrmSatisfactionSurvey getSurveyById(Integer id, Integer merchantId) {
        LambdaQueryWrapper<CrmSatisfactionSurvey> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmSatisfactionSurvey::getId, id);
        if (merchantId != null) {
            wrapper.eq(CrmSatisfactionSurvey::getCreatedBy, merchantId);
        }
        return crmSatisfactionSurveyMapper.selectOne(wrapper);
    }

    @Override
    public List<CrmSatisfactionSurvey> getAllSurveys() {
        return crmSatisfactionSurveyMapper.selectList(null);
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey closeSurvey(Integer surveyId, Integer merchantId) {
        CrmSatisfactionSurvey survey = crmSatisfactionSurveyMapper.selectById(surveyId);
        if (survey != null) {
            survey.setStatus("closed");
            survey.setUpdatedAt(LocalDateTime.now());
            crmSatisfactionSurveyMapper.updateById(survey);
        }
        return survey;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey publishSurvey(Integer surveyId, Integer merchantId) {
        CrmSatisfactionSurvey survey = crmSatisfactionSurveyMapper.selectById(surveyId);
        if (survey != null) {
            survey.setStatus("published");
            crmSatisfactionSurveyMapper.updateById(survey);
        }
        return survey;
    }

    @Override
    @Transactional
    public CrmSatisfactionSurvey updateSurvey(Integer id, String title, String description, String questions, String status, Integer merchantId) {
        CrmSatisfactionSurvey survey = crmSatisfactionSurveyMapper.selectById(id);
        if (survey != null) {
            survey.setSurveyTitle(title);
            survey.setSurveyDescription(description);
            survey.setQuestions(questions);
            survey.setStatus(status);
            crmSatisfactionSurveyMapper.updateById(survey);
        }
        return survey;
    }

    @Override
    @Transactional
    public CrmSurveyResponse submitSurveyResponse(CrmSurveyResponse response) {
        response.setCreatedAt(LocalDateTime.now());
        crmSurveyResponseMapper.insert(response);
        return response;
    }

    @Override
    public SurveyStatsDTO getSurveyStats(Integer id, Integer merchantId) {
        CrmSatisfactionSurvey survey = crmSatisfactionSurveyMapper.selectById(id);
        if (survey == null) {
            return null;
        }
        
        SurveyStatsDTO stats = new SurveyStatsDTO();
        stats.setSurveyId(id);
        stats.setSurveyTitle(survey.getSurveyTitle());
        
        long totalResponses = survey.getTotalResponses() != null ? survey.getTotalResponses().longValue() : 0L;
        stats.setTotalResponses(totalResponses);
        
        return stats;
    }

    @Override
    public org.springframework.data.domain.Page<CrmSatisfactionSurvey> getSurveys(Integer merchantId, String keyword, String status, org.springframework.data.domain.Pageable pageable) {
        Page<CrmSatisfactionSurvey> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmSatisfactionSurvey> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(CrmSatisfactionSurvey::getSurveyTitle, keyword);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmSatisfactionSurvey::getStatus, status);
        }
        wrapper.orderByDesc(CrmSatisfactionSurvey::getCreatedAt);
        
        Page<CrmSatisfactionSurvey> result = crmSatisfactionSurveyMapper.selectPage(page, wrapper);
        return new org.springframework.data.domain.PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<CrmSurveyResponse> getSurveyResponses(Integer surveyId) {
        return new ArrayList<>();
    }

    @Override
    public Map<String, Object> getSurveyStatistics(Integer surveyId) {
        CrmSatisfactionSurvey survey = getSurveyById(surveyId);
        if (survey == null) {
            throw new RuntimeException("满意度调查不存在");
        }

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("survey", survey);
        
        List<CrmSurveyResponse> responses = getSurveyResponses(surveyId);
        statistics.put("totalResponses", responses.size());
        
        if (!responses.isEmpty()) {
            double averageRating = responses.stream()
                    .mapToInt(r -> r.getOverallRating() != null ? r.getOverallRating() : 0)
                    .average()
                    .orElse(0.0);
            statistics.put("averageRating", averageRating);
            
            Map<Integer, Long> ratingDistribution = responses.stream()
                    .filter(r -> r.getOverallRating() != null)
                    .collect(Collectors.groupingBy(CrmSurveyResponse::getOverallRating, Collectors.counting()));
            statistics.put("ratingDistribution", ratingDistribution);
        }
        
        return statistics;
    }

    @Override
    public Map<String, Object> getServiceRequestStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        long totalRequests = crmServiceRequestMapper.selectCount(null);
        
        long pendingRequests = crmServiceRequestMapper.selectCount(
            new LambdaQueryWrapper<CrmServiceRequest>()
                .eq(CrmServiceRequest::getStatus, "pending")
        );
        
        long inProgressRequests = crmServiceRequestMapper.selectCount(
            new LambdaQueryWrapper<CrmServiceRequest>()
                .eq(CrmServiceRequest::getStatus, "in_progress")
        );
        
        long resolvedRequests = crmServiceRequestMapper.selectCount(
            new LambdaQueryWrapper<CrmServiceRequest>()
                .eq(CrmServiceRequest::getStatus, "resolved")
        );
        
        long closedRequests = crmServiceRequestMapper.selectCount(
            new LambdaQueryWrapper<CrmServiceRequest>()
                .eq(CrmServiceRequest::getStatus, "closed")
        );
        
        List<CrmServiceRequest> allRequests = crmServiceRequestMapper.selectList(null);
        List<CrmServiceRequest> ratedRequests = allRequests.stream()
                .filter(r -> r.getSatisfactionRating() != null)
                .collect(Collectors.toList());
        
        double averageSatisfaction = 0.0;
        if (!ratedRequests.isEmpty()) {
            averageSatisfaction = ratedRequests.stream()
                    .mapToInt(CrmServiceRequest::getSatisfactionRating)
                    .average()
                    .orElse(0.0);
        }
        
        statistics.put("totalRequests", totalRequests);
        statistics.put("pendingRequests", pendingRequests);
        statistics.put("inProgressRequests", inProgressRequests);
        statistics.put("resolvedRequests", resolvedRequests);
        statistics.put("closedRequests", closedRequests);
        statistics.put("averageSatisfaction", averageSatisfaction);
        
        Map<String, Long> typeDistribution = allRequests.stream()
                .collect(Collectors.groupingBy(CrmServiceRequest::getRequestType, Collectors.counting()));
        statistics.put("typeDistribution", typeDistribution);
        
        Map<String, Long> priorityDistribution = allRequests.stream()
                .collect(Collectors.groupingBy(CrmServiceRequest::getPriority, Collectors.counting()));
        statistics.put("priorityDistribution", priorityDistribution);
        
        return statistics;
    }

    @Override
    public Map<String, Object> getHandlerPerformance(Integer handlerId) {
        List<CrmServiceRequest> handledRequests = crmServiceRequestMapper.selectByHandlerId(handlerId);
        
        Map<String, Object> performance = new HashMap<>();
        performance.put("handler", adminMapper.selectById(handlerId));
        performance.put("totalHandled", handledRequests.size());
        
        long resolvedCount = handledRequests.stream()
                .filter(r -> "resolved".equals(r.getStatus()))
                .count();
        performance.put("resolvedCount", resolvedCount);
        
        if (!handledRequests.isEmpty()) {
            double resolutionRate = resolvedCount * 100.0 / handledRequests.size();
            performance.put("resolutionRate", resolutionRate);
        }
        
        List<CrmServiceRequest> ratedRequests = handledRequests.stream()
                .filter(r -> r.getSatisfactionRating() != null)
                .collect(Collectors.toList());
        
        if (!ratedRequests.isEmpty()) {
            double averageSatisfaction = ratedRequests.stream()
                    .mapToInt(CrmServiceRequest::getSatisfactionRating)
                    .average()
                    .orElse(0.0);
            performance.put("averageSatisfaction", averageSatisfaction);
        }
        
        if (!handledRequests.isEmpty()) {
            long totalResponseTime = handledRequests.stream()
                    .filter(r -> r.getResponseTime() != null)
                    .count();
            
            if (totalResponseTime > 0) {
                double averageResponseTime = handledRequests.stream()
                        .filter(r -> r.getResponseTime() != null)
                        .mapToLong(r -> ChronoUnit.MINUTES.between(r.getCreatedAt(), r.getResponseTime()))
                        .average()
                        .orElse(0.0);
                performance.put("averageResponseTime", averageResponseTime);
            }
        }
        
        return performance;
    }

    @Override
    public List<CrmServiceRequest> getOverdueRequests() {
        List<CrmServiceRequest> allRequests = crmServiceRequestMapper.selectList(
            new LambdaQueryWrapper<CrmServiceRequest>()
                .in(CrmServiceRequest::getStatus, "pending", "in_progress", "assigned")
        );
        
        LocalDateTime now = LocalDateTime.now();
        return allRequests.stream()
                .filter(r -> {
                    if (r.getCreatedAt() == null) return false;
                    
                    long hoursSinceCreated = ChronoUnit.HOURS.between(r.getCreatedAt(), now);
                    
                    String priority = r.getPriority() != null ? r.getPriority() : "medium";
                    int maxHours = "high".equals(priority) ? 24 : 
                                   "urgent".equals(priority) ? 4 : 
                                   "low".equals(priority) ? 72 : 48;
                    
                    return hoursSinceCreated > maxHours;
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CrmServiceRequest escalateRequest(Integer requestId, String reason) {
        CrmServiceRequest request = getServiceRequestById(requestId);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }

        request.setPriority("urgent");
        String content = request.getContent() + "\n\n[升级处理] " + reason;
        request.setContent(content);
        crmServiceRequestMapper.updateById(request);
        
        return request;
    }

    @Override
    @Transactional
    public void autoAssignRequests() {
        List<CrmServiceRequest> pendingRequests = crmServiceRequestMapper.selectByStatus("pending");
        
        List<Admin> admins = adminMapper.selectList(null);
        if (admins.isEmpty()) {
            return;
        }
        
        int index = 0;
        for (CrmServiceRequest request : pendingRequests) {
            Admin admin = admins.get(index % admins.size());
            request.setAssignedTo(admin.getId());
            request.setStatus("assigned");
            crmServiceRequestMapper.updateById(request);
            index++;
        }
    }

    @Override
    @Transactional
    public void autoCloseResolvedRequests() {
        List<CrmServiceRequest> resolvedRequests = crmServiceRequestMapper.selectByStatus("resolved");
        
        LocalDateTime threshold = LocalDateTime.now().minusDays(7);
        
        for (CrmServiceRequest request : resolvedRequests) {
            if (request.getResolvedTime() != null && request.getResolvedTime().isBefore(threshold)) {
                request.setStatus("closed");
                crmServiceRequestMapper.updateById(request);
            }
        }
    }

    @Override
    public Map<String, Object> getSatisfactionAnalysis() {
        Map<String, Object> analysis = new HashMap<>();
        
        List<CrmServiceRequest> allRequests = crmServiceRequestMapper.selectList(null);
        List<CrmServiceRequest> ratedRequests = allRequests.stream()
                .filter(r -> r.getSatisfactionRating() != null)
                .collect(Collectors.toList());
        
        analysis.put("totalRequests", allRequests.size());
        analysis.put("ratedRequests", ratedRequests.size());
        
        if (!ratedRequests.isEmpty()) {
            double participationRate = ratedRequests.size() * 100.0 / allRequests.size();
            analysis.put("participationRate", participationRate);
            
            double averageRating = ratedRequests.stream()
                    .mapToInt(CrmServiceRequest::getSatisfactionRating)
                    .average()
                    .orElse(0.0);
            analysis.put("averageRating", averageRating);
            
            Map<Integer, Long> ratingDistribution = ratedRequests.stream()
                    .collect(Collectors.groupingBy(CrmServiceRequest::getSatisfactionRating, Collectors.counting()));
            analysis.put("ratingDistribution", ratingDistribution);
            
            Map<String, Double> typeSatisfaction = allRequests.stream()
                    .filter(r -> r.getSatisfactionRating() != null)
                    .collect(Collectors.groupingBy(
                        CrmServiceRequest::getRequestType,
                        Collectors.averagingInt(CrmServiceRequest::getSatisfactionRating)
                    ));
            analysis.put("typeSatisfaction", typeSatisfaction);
        }
        
        return analysis;
    }

    private void loadRelatedData(CrmServiceRequest request) {
        if (request.getUserId() != null) {
            request.setUser(userMapper.selectById(request.getUserId()));
        }
        if (request.getCustomerId() != null) {
            request.setCustomer(crmCustomerMapper.selectById(request.getCustomerId()));
        }
        if (request.getAssignedTo() != null) {
            request.setAssignee(adminMapper.selectById(request.getAssignedTo()));
        }
        if (request.getHandledBy() != null) {
            request.setHandler(adminMapper.selectById(request.getHandledBy()));
        }
    }

    private String generateRequestNo() {
        return "SR" + System.currentTimeMillis() + new Random().nextInt(1000);
    }

    @EventListener(condition = "#event.status == 'pending' || #event.status == 'approved'")
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleReviewCreated(Review event) {
        logger.info("监听到评价创建事件，同步到服务请求模块，评价 ID: {}", event.getId());
        try {
            if (event.getRating() != null && event.getRating() <= 2) {
                CrmServiceRequest serviceRequest = new CrmServiceRequest();
                serviceRequest.setUserId(event.getUserId());
                
                if (event.getAppointmentId() != null) {
                    Appointment appointment = appointmentMapper.selectById(event.getAppointmentId());
                    if (appointment != null) {
                        CrmCustomer customer = crmCustomerMapper.selectByUserId(event.getUserId());
                        if (customer != null) {
                            serviceRequest.setCustomerId(customer.getId());
                        }
                    }
                }
                
                serviceRequest.setTitle("低分评价跟进：" + event.getId());
                serviceRequest.setContent("用户对评价 ID: " + event.getId() + " 给出了低分（" + event.getRating() + "分）\n评价内容：" + event.getComment());
                serviceRequest.setRequestType("complaint");
                serviceRequest.setPriority(event.getRating() == 1 ? "urgent" : "high");
                serviceRequest.setStatus("pending");
                
                crmServiceRequestMapper.insert(serviceRequest);
                logger.info("已创建服务请求用于跟进低分评价，服务请求 ID: {}", serviceRequest.getId());
            } else {
                logger.info("评价 ID: {} 评分良好，无需创建服务请求", event.getId());
            }
        } catch (Exception e) {
            logger.error("处理评价创建事件失败", e);
        }
    }

    @Override
    public Map<String, Object> getServiceRequestStats(Integer merchantId, java.time.LocalDate startDate, java.time.LocalDate endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        java.time.LocalDateTime startDateTime = startDate != null ? startDate.atStartOfDay() : null;
        java.time.LocalDateTime endDateTime = endDate != null ? endDate.atTime(23, 59, 59) : null;
        
        LambdaQueryWrapper<CrmServiceRequest> wrapper = new LambdaQueryWrapper<>();
        if (startDateTime != null && endDateTime != null) {
            wrapper.between(CrmServiceRequest::getCreatedAt, startDateTime, endDateTime);
        }
        
        long totalRequests = crmServiceRequestMapper.selectCount(wrapper);
        stats.put("totalRequests", totalRequests);
        
        wrapper.eq(CrmServiceRequest::getStatus, "pending");
        stats.put("pendingRequests", crmServiceRequestMapper.selectCount(wrapper));
        
        wrapper = new LambdaQueryWrapper<>();
        if (startDateTime != null && endDateTime != null) {
            wrapper.between(CrmServiceRequest::getCreatedAt, startDateTime, endDateTime);
        }
        wrapper.eq(CrmServiceRequest::getStatus, "in_progress");
        stats.put("inProgressRequests", crmServiceRequestMapper.selectCount(wrapper));
        
        wrapper = new LambdaQueryWrapper<>();
        if (startDateTime != null && endDateTime != null) {
            wrapper.between(CrmServiceRequest::getCreatedAt, startDateTime, endDateTime);
        }
        wrapper.eq(CrmServiceRequest::getStatus, "resolved");
        stats.put("resolvedRequests", crmServiceRequestMapper.selectCount(wrapper));
        
        wrapper = new LambdaQueryWrapper<>();
        if (startDateTime != null && endDateTime != null) {
            wrapper.between(CrmServiceRequest::getCreatedAt, startDateTime, endDateTime);
        }
        wrapper.eq(CrmServiceRequest::getStatus, "closed");
        stats.put("closedRequests", crmServiceRequestMapper.selectCount(wrapper));
        
        return stats;
    }

    @Override
    public ServiceRequestDTO getServiceRequestById(Integer id, Integer merchantId) {
        CrmServiceRequest request = getServiceRequestById(id);
        if (request == null) {
            return null;
        }
        return convertToDTO(request);
    }

    @Override
    public org.springframework.data.domain.Page<ServiceRequestDTO> getServiceRequests(
            Integer merchantId, String type, String status, Integer customerId,
            java.time.LocalDate startDate, java.time.LocalDate endDate, Pageable pageable) {
        Page<CrmServiceRequest> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmServiceRequest> wrapper = new LambdaQueryWrapper<>();
        
        if (type != null && !type.isEmpty()) {
            wrapper.eq(CrmServiceRequest::getRequestType, type);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmServiceRequest::getStatus, status);
        }
        
        if (customerId != null) {
            wrapper.eq(CrmServiceRequest::getCustomerId, customerId);
        }
        
        if (startDate != null) {
            wrapper.ge(CrmServiceRequest::getCreatedAt, startDate.atStartOfDay());
        }
        
        if (endDate != null) {
            wrapper.le(CrmServiceRequest::getCreatedAt, endDate.atTime(23, 59, 59));
        }
        
        wrapper.orderByDesc(CrmServiceRequest::getCreatedAt);
        
        Page<CrmServiceRequest> result = crmServiceRequestMapper.selectPage(page, wrapper);
        result.getRecords().forEach(this::loadRelatedData);
        
        List<ServiceRequestDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public ServiceRequestDTO updateServiceRequest(Integer id, String status, String handlerId, 
            String response, String remark, Integer merchantId) {
        CrmServiceRequest request = getServiceRequestById(id);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }
        
        if (status != null && !status.isEmpty()) {
            request.setStatus(status);
        }
        
        if (handlerId != null && !handlerId.isEmpty()) {
            request.setHandledBy(Integer.parseInt(handlerId));
        }
        
        if (response != null && !response.isEmpty()) {
            request.setSolution(response);
        }
        
        request.setUpdatedAt(LocalDateTime.now());
        crmServiceRequestMapper.updateById(request);
        
        return convertToDTO(getServiceRequestById(id));
    }

    @Override
    @Transactional
    public ServiceRequestDTO assignServiceRequest(Integer id, String handlerId, String remark, Integer merchantId) {
        CrmServiceRequest request = getServiceRequestById(id);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }
        
        if (handlerId != null && !handlerId.isEmpty()) {
            request.setHandledBy(Integer.parseInt(handlerId));
            request.setAssignedTo(Integer.parseInt(handlerId));
            request.setStatus("assigned");
        }
        
        request.setUpdatedAt(LocalDateTime.now());
        crmServiceRequestMapper.updateById(request);
        
        return convertToDTO(getServiceRequestById(id));
    }

    @Override
    @Transactional
    public ServiceRequestDTO handleServiceRequest(Integer id, String response, String remark, Integer merchantId) {
        CrmServiceRequest request = getServiceRequestById(id);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }
        
        if (response != null && !response.isEmpty()) {
            request.setSolution(response);
        }
        
        request.setStatus("in_progress");
        request.setResponseTime(LocalDateTime.now());
        request.setUpdatedAt(LocalDateTime.now());
        crmServiceRequestMapper.updateById(request);
        
        return convertToDTO(getServiceRequestById(id));
    }

    @Override
    @Transactional
    public ServiceRequestDTO closeServiceRequest(Integer id, String remark, Integer merchantId) {
        CrmServiceRequest request = getServiceRequestById(id);
        if (request == null) {
            throw new RuntimeException("服务请求不存在");
        }
        
        request.setStatus("closed");
        request.setResolvedTime(LocalDateTime.now());
        request.setUpdatedAt(LocalDateTime.now());
        crmServiceRequestMapper.updateById(request);
        
        return convertToDTO(getServiceRequestById(id));
    }

    private ServiceRequestDTO convertToDTO(CrmServiceRequest request) {
        if (request == null) {
            return null;
        }
        
        ServiceRequestDTO dto = new ServiceRequestDTO();
        dto.setId(request.getId());
        dto.setStatus(request.getStatus());
        dto.setCreatedAt(request.getCreatedAt());
        dto.setUpdatedAt(request.getUpdatedAt());
        
        if (request.getCustomerId() != null) {
            dto.setCustomerId(request.getCustomerId());
            if (request.getCustomer() != null) {
                dto.setCustomerName(request.getCustomer().getName());
                dto.setCustomerPhone(request.getCustomer().getPhone());
            }
        }
        
        if (request.getAssignedTo() != null) {
            dto.setAssignedTo(request.getAssignedTo());
            if (request.getAssignee() != null) {
                dto.setAssignedToName(request.getAssignee().getUsername());
            }
        }
        
        dto.setServiceType(request.getRequestType());
        dto.setServiceName(request.getTitle());
        dto.setRequirements(request.getContent());
        dto.setReview(request.getSolution());
        dto.setRating(request.getSatisfactionRating());
        dto.setCompletedTime(request.getResolvedTime());
        
        return dto;
    }
}
