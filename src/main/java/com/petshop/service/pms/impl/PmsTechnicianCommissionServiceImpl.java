package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsTechnicianCommissionService;
import com.petshop.dto.pms.*;
import java.util.List;
import org.springframework.stereotype.Service;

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
        // TODO
    }

}