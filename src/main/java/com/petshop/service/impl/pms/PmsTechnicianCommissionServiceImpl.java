package com.petshop.service.impl.pms;

import com.petshop.service.impl.pms.PmsTechnicianCommissionServiceImpl;


import com.petshop.dto.pms.TechnicianCommissionCreateRequest;
import com.petshop.dto.pms.TechnicianCommissionDTO;
import com.petshop.service.pms.PmsTechnicianCommissionService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PmsTechnicianCommissionServiceImpl implements PmsTechnicianCommissionService {

    @Override
    public List<TechnicianCommissionDTO> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<TechnicianCommissionDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        return List.of();
    }

    @Override
    public TechnicianCommissionDTO create(Integer merchantId, TechnicianCommissionCreateRequest request) {
        return null;
    }

    @Override
    public TechnicianCommissionDTO calculateCommission(Integer technicianId, Integer merchantId, String settlementPeriod) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO: implement
    }
}
