package com.petshop.service.impl.pms;

import com.petshop.service.impl.pms.PmsTechnicianSkillServiceImpl;


import com.petshop.dto.pms.TechnicianSkillDTO;
import com.petshop.dto.pms.TechnicianSkillUpdateRequest;
import com.petshop.service.pms.PmsTechnicianSkillService;


import org.springframework.stereotype.Service;
import java.util.List;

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
        // TODO: implement
    }
}
