package com.petshop.service.pms;

import com.petshop.dto.ServiceRecordDTO;
import com.petshop.dto.ServiceRecordCreateRequest;
import com.petshop.dto.ServiceRecordUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface PmsServiceRecordService {
    
    ServiceRecordDTO create(ServiceRecordCreateRequest request, Integer merchantId);
    
    ServiceRecordDTO update(Integer id, ServiceRecordUpdateRequest request, Integer merchantId);
    
    ServiceRecordDTO getById(Integer id, Integer merchantId);
    
    Page<ServiceRecordDTO> list(Integer merchantId, String status, String keyword, Pageable pageable);
    
    List<ServiceRecordDTO> listByAppointmentId(Integer appointmentId, Integer merchantId);
    
    void delete(Integer id, Integer merchantId);
    
    ServiceRecordDTO completeService(Integer id, Integer merchantId);
    
    ServiceRecordDTO calculateQualityScore(Integer id);
}
