package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface PmsTechnicianScheduleService {
    List<TechnicianScheduleDTO> findByMerchantId(Integer merchantId);
    List<TechnicianScheduleDTO> findByTechnicianId(Integer technicianId, Integer merchantId);
    List<TechnicianScheduleDTO> findByDateRange(Integer merchantId, LocalDate startDate, LocalDate endDate);
    TechnicianScheduleDTO create(Integer merchantId, TechnicianScheduleCreateRequest request);
    void delete(Integer id, Integer merchantId);
    boolean hasScheduleConflict(Integer technicianId, LocalDate workDate, LocalTime startTime, LocalTime endTime, Integer excludeId);
}
