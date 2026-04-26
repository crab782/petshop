package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import java.util.List;

public interface PmsTechnicianLeaveService {
    List<TechnicianLeaveDTO> findByMerchantId(Integer merchantId);
    List<TechnicianLeaveDTO> findByTechnicianId(Integer technicianId, Integer merchantId);
    TechnicianLeaveDTO create(Integer merchantId, TechnicianLeaveCreateRequest request);
    TechnicianLeaveDTO approve(Integer id, Integer merchantId, TechnicianLeaveApproveRequest request);
    void delete(Integer id, Integer merchantId);
}
