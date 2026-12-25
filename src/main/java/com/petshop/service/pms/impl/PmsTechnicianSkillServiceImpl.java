package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsTechnicianSkillService;
import com.petshop.dto.pms.*;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsTechnicianSkillServiceImpl implements PmsTechnicianSkillService {

    @Override
    public List<TechnicianSkillDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        return List.of();
    }

    @Override
    public TechnicianSkillDTO create(Integer merchantId, Integer technicianId, TechnicianSkillUpdateRequest request) {
        return null;
    }

    @Override
    public TechnicianSkillDTO update(Integer id, Integer merchantId, TechnicianSkillUpdateRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

}