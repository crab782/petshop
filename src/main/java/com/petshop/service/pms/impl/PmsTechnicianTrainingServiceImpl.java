package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsTechnicianTrainingService;
import com.petshop.dto.pms.*;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsTechnicianTrainingServiceImpl implements PmsTechnicianTrainingService {

    @Override
    public List<TechnicianTrainingDTO> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<TechnicianTrainingDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        return List.of();
    }

    @Override
    public TechnicianTrainingDTO create(Integer merchantId, TechnicianTrainingCreateRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

}