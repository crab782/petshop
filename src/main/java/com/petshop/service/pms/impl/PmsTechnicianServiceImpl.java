package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsTechnicianService;
import com.petshop.dto.pms.*;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsTechnicianServiceImpl implements PmsTechnicianService {

    @Override
    public List<TechnicianDTO> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public TechnicianDTO findById(Integer id) {
        return null;
    }

    @Override
    public TechnicianDTO create(Integer merchantId, TechnicianCreateRequest request) {
        return null;
    }

    @Override
    public TechnicianDTO update(Integer id, Integer merchantId, TechnicianUpdateRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO
    }

    @Override
    public List<TechnicianSkillDTO> getTechnicianSkills(Integer technicianId, Integer merchantId) {
        return List.of();
    }

    @Override
    public List<TechnicianSkillDTO> updateTechnicianSkills(Integer technicianId, Integer merchantId, List<TechnicianSkillUpdateRequest> skills) {
        return List.of();
    }

    @Override
    public TechnicianStatsDTO getTechnicianStats(Integer technicianId, Integer merchantId) {
        return null;
    }

    @Override
    public List<TechnicianStatsDTO> getAllTechniciansStats(Integer merchantId) {
        return List.of();
    }

}