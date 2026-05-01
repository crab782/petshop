package com.petshop.service.pms;

import com.petshop.dto.ServiceRecordDTO;
import com.petshop.dto.pms.ServiceProcessCreateRequest;
import com.petshop.entity.pms.PmsServiceException;
import com.petshop.entity.pms.PmsServiceFeedback;
import com.petshop.entity.pms.PmsServiceImprovement;
import com.petshop.entity.pms.PmsServiceProcess;
import com.petshop.entity.pms.PmsServiceQualityCheck;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface PmsServiceProcessService {
    
    ServiceRecordDTO startService(Integer appointmentId, Integer technicianId, Integer merchantId);
    
    ServiceRecordDTO completeService(Integer recordId, Integer merchantId);
    
    PmsServiceFeedback addFeedback(Integer recordId, String feedbackType, String content, Integer userId, Integer merchantId);
    
    PmsServiceQualityCheck performQualityCheck(Integer recordId, Integer inspectorId, Integer merchantId);
    
    PmsServiceException reportException(Integer recordId, String exceptionType, String description, Integer reporterId, Integer merchantId);
    
    PmsServiceImprovement createImprovement(String sourceType, Integer sourceId, String problemDescription, String improvementPlan, Integer merchantId);
    
    Map<String, Object> getServiceProcessStats(Integer merchantId, Integer recordId);
    
    Page<ServiceRecordDTO> listServiceRecords(Integer merchantId, String status, Pageable pageable);
    
    List<PmsServiceException> getActiveExceptions(Integer merchantId);
    
    List<PmsServiceImprovement> getPendingImprovements(Integer merchantId);

    List<PmsServiceProcess> findByMerchantId(Integer merchantId);

    List<PmsServiceProcess> findByServiceItemId(Integer serviceItemId);

    PmsServiceProcess create(Integer serviceItemId, ServiceProcessCreateRequest request, Integer merchantId);
}
