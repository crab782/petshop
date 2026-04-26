package com.petshop.service.pms;

import com.petshop.entity.pms.PmsServiceFeedback;
import com.petshop.dto.ServiceFeedbackRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PmsServiceFeedbackService {
    
    PmsServiceFeedback create(Integer recordId, ServiceFeedbackRequest request, Integer merchantId, Integer userId);
    
    PmsServiceFeedback getById(Integer id, Integer merchantId);
    
    Page<PmsServiceFeedback> list(Integer merchantId, String feedbackType, String responseStatus, Pageable pageable);
    
    List<PmsServiceFeedback> listByRecordId(Integer recordId, Integer merchantId);
    
    PmsServiceFeedback respond(Integer id, String responseContent, Integer responderId, Integer merchantId);
    
    void delete(Integer id, Integer merchantId);
    
    void detectAutoFeedback(String content, Integer merchantId);
}
