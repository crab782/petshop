package com.petshop.service.impl.pms;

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
