package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import java.util.List;

public interface PmsTechnicianSkillService {
    List<TechnicianSkillDTO> findByTechnicianId(Integer technicianId, Integer merchantId);
    TechnicianSkillDTO create(Integer merchantId, Integer technicianId, TechnicianSkillUpdateRequest request);
    TechnicianSkillDTO update(Integer id, Integer merchantId, TechnicianSkillUpdateRequest request);
    void delete(Integer id, Integer merchantId);
}
