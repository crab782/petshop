package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsTechnicianAssessmentService;
import com.petshop.dto.pms.*;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsTechnicianAssessmentServiceImpl implements PmsTechnicianAssessmentService {

    @Override
    public List<TechnicianAssessmentDTO> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<TechnicianAssessmentDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        return List.of();
    }

    @Override
    public TechnicianAssessmentDTO create(Integer merchantId, TechnicianAssessmentCreateRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

}