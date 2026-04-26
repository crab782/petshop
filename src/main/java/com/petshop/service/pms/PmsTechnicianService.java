package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import java.util.List;

public interface PmsTechnicianService {
    List<TechnicianDTO> findByMerchantId(Integer merchantId);
    TechnicianDTO findById(Integer id);
    TechnicianDTO create(Integer merchantId, TechnicianCreateRequest request);
    TechnicianDTO update(Integer id, Integer merchantId, TechnicianUpdateRequest request);
    void delete(Integer id, Integer merchantId);
    List<TechnicianSkillDTO> getTechnicianSkills(Integer technicianId, Integer merchantId);
    List<TechnicianSkillDTO> updateTechnicianSkills(Integer technicianId, Integer merchantId, List<TechnicianSkillUpdateRequest> skills);
    TechnicianStatsDTO getTechnicianStats(Integer technicianId, Integer merchantId);
    List<TechnicianStatsDTO> getAllTechniciansStats(Integer merchantId);
}
