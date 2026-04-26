package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import java.util.List;

public interface PmsTechnicianTrainingService {
    List<TechnicianTrainingDTO> findByMerchantId(Integer merchantId);
    List<TechnicianTrainingDTO> findByTechnicianId(Integer technicianId, Integer merchantId);
    TechnicianTrainingDTO create(Integer merchantId, TechnicianTrainingCreateRequest request);
    void delete(Integer id, Integer merchantId);
}
