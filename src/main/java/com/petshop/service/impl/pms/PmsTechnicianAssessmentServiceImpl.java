package com.petshop.service.impl.pms;

import org.springframework.stereotype.Service;
import java.util.List;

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
        // TODO: implement
    }
}
