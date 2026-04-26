package com.petshop.service.pms;

import com.petshop.entity.pms.PmsServiceImprovement;
import com.petshop.dto.ServiceImprovementRequest;
import com.petshop.dto.ServiceImprovementUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PmsServiceImprovementService {
    
    PmsServiceImprovement create(ServiceImprovementRequest request, Integer merchantId);
    
    PmsServiceImprovement update(Integer id, ServiceImprovementUpdateRequest request, Integer merchantId);
    
    PmsServiceImprovement getById(Integer id, Integer merchantId);
    
    Page<PmsServiceImprovement> list(Integer merchantId, String sourceType, String implementationStatus, Pageable pageable);
    
    List<PmsServiceImprovement> listBySource(String sourceType, Integer sourceId, Integer merchantId);
    
    void delete(Integer id, Integer merchantId);
    
    PmsServiceImprovement verifyEffect(Integer id, String effectEvaluation, Integer merchantId);
}
