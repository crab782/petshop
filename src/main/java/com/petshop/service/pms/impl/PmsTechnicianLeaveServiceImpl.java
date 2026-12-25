package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsTechnicianLeaveService;
import com.petshop.dto.pms.*;
import java.util.List;
import org.springframework.stereotype.Service;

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
        // TODO
    }

}