package com.petshop.service.impl.pms;

import com.petshop.service.impl.pms.PmsTechnicianScheduleServiceImpl;


import com.petshop.dto.pms.TechnicianScheduleCreateRequest;
import com.petshop.dto.pms.TechnicianScheduleDTO;
import com.petshop.service.pms.PmsTechnicianScheduleService;


import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
public class PmsTechnicianScheduleServiceImpl implements PmsTechnicianScheduleService {

    @Override
    public List<TechnicianScheduleDTO> findByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<TechnicianScheduleDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        return List.of();
    }

    @Override
    public List<TechnicianScheduleDTO> findByDateRange(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        return List.of();
    }

    @Override
    public TechnicianScheduleDTO create(Integer merchantId, TechnicianScheduleCreateRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO: implement
    }

    @Override
    public boolean hasScheduleConflict(Integer technicianId, LocalDate workDate, LocalTime startTime, LocalTime endTime, Integer excludeId) {
        return false;
    }
}
