package com.petshop.service.pms;

import com.petshop.entity.pms.PmsServiceQualityCheck;
import com.petshop.dto.QualityCheckRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PmsServiceQualityService {
    
    PmsServiceQualityCheck create(Integer recordId, QualityCheckRequest request, Integer inspectorId, Integer merchantId);
    
    PmsServiceQualityCheck getById(Integer id, Integer merchantId);
    
    Page<PmsServiceQualityCheck> list(Integer merchantId, String checkType, String status, Pageable pageable);
    
    List<PmsServiceQualityCheck> listByRecordId(Integer recordId, Integer merchantId);
    
    PmsServiceQualityCheck update(Integer id, QualityCheckRequest request, Integer merchantId);
    
    void delete(Integer id, Integer merchantId);
    
    java.math.BigDecimal calculateServiceQualityScore(Integer recordId);
}
