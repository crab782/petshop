package com.petshop.service.impl.pms;

import com.petshop.service.impl.pms.PmsTechnicianLeaveServiceImpl;


import com.petshop.dto.pms.TechnicianLeaveApproveRequest;
import com.petshop.dto.pms.TechnicianLeaveCreateRequest;
import com.petshop.dto.pms.TechnicianLeaveDTO;
import com.petshop.service.pms.PmsTechnicianLeaveService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PmsTechnicianLeaveServiceImpl implements PmsTechnicianLeaveService {

    @Override
    public List<TechnicianLeaveDTO> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<TechnicianLeaveDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        return List.of();
    }

    @Override
    public TechnicianLeaveDTO create(Integer merchantId, TechnicianLeaveCreateRequest request) {
        return null;
    }

    @Override
    public TechnicianLeaveDTO approve(Integer id, Integer merchantId, TechnicianLeaveApproveRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO: implement
    }
}
