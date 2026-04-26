package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import java.util.List;

public interface PmsTechnicianCommissionService {
    List<TechnicianCommissionDTO> findByMerchantId(Integer merchantId);
    List<TechnicianCommissionDTO> findByTechnicianId(Integer technicianId, Integer merchantId);
    TechnicianCommissionDTO create(Integer merchantId, TechnicianCommissionCreateRequest request);
    TechnicianCommissionDTO calculateCommission(Integer technicianId, Integer merchantId, String settlementPeriod);
    void delete(Integer id, Integer merchantId);
}
