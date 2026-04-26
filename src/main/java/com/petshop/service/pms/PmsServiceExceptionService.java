package com.petshop.service.pms;

import com.petshop.entity.pms.PmsServiceException;
import com.petshop.dto.ServiceExceptionRequest;
import com.petshop.dto.ServiceExceptionHandleRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PmsServiceExceptionService {
    
    PmsServiceException report(ServiceExceptionRequest request, Integer reporterId, Integer merchantId);
    
    PmsServiceException getById(Integer id, Integer merchantId);
    
    Page<PmsServiceException> list(Integer merchantId, String exceptionType, String severityLevel, String status, Pageable pageable);
    
    List<PmsServiceException> listByRecordId(Integer recordId, Integer merchantId);
    
    PmsServiceException handle(Integer id, ServiceExceptionHandleRequest request, Integer merchantId);
    
    void delete(Integer id, Integer merchantId);
    
    void autoDetectExceptions(Integer recordId, Integer merchantId);
    
    List<PmsServiceException> getHighPriorityExceptions(Integer merchantId);
}
