package com.petshop.service.impl.pms;

import com.petshop.service.impl.pms.PmsTechnicianTrainingServiceImpl;


import com.petshop.dto.pms.TechnicianTrainingCreateRequest;
import com.petshop.dto.pms.TechnicianTrainingDTO;
import com.petshop.service.pms.PmsTechnicianTrainingService;


import org.springframework.stereotype.Service;
import java.util.List;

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
        // TODO: implement
    }
}
