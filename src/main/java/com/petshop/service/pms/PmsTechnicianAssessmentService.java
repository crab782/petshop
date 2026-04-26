package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import java.util.List;

public interface PmsTechnicianAssessmentService {
    List<TechnicianAssessmentDTO> findByMerchantId(Integer merchantId);
    List<TechnicianAssessmentDTO> findByTechnicianId(Integer technicianId, Integer merchantId);
    TechnicianAssessmentDTO create(Integer merchantId, TechnicianAssessmentCreateRequest request);
    void delete(Integer id, Integer merchantId);
}
