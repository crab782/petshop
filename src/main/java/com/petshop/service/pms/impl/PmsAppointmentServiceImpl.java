package com.petshop.service.pms.impl;

import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsAppointment;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import java.util.*;
import com.petshop.service.pms.*;

@Service("pmsAppointmentServiceImpl_com_petshop_service_pms_impl")
public class PmsAppointmentServiceImpl implements PmsAppointmentService {

    @Override public List<PmsAppointment> getAppointmentList(Integer merchantId, AppointmentListQuery query) { return java.util.Collections.emptyList(); }
    @Override public PmsAppointment getAppointmentById(Integer merchantId, Integer id) { return null; }
    @Override public PmsAppointment createAppointment(Integer merchantId, AppointmentCreateRequest request) { return null; }
    @Override public PmsAppointment updateAppointment(Integer merchantId, Integer id, AppointmentUpdateRequest request) { return null; }
    @Override public void cancelAppointment(Integer merchantId, Integer id, String reason) {  }
    @Override public PmsAppointment confirmAppointment(Integer merchantId, Integer id) { return null; }
    @Override public PmsAppointment allocateTechnician(Integer merchantId, Integer id, AppointmentAllocateRequest request) { return null; }
    @Override public boolean checkConflict(Integer merchantId, Integer technicianId, LocalDate date, LocalTime time, Integer excludeId) { return false; }
    @Override public List<PmsAppointment> getCalendarData(Integer merchantId, AppointmentCalendarQuery query) { return java.util.Collections.emptyList(); }
    @Override public Map<String, Object> getAppointmentStats(Integer merchantId, LocalDate startDate, LocalDate endDate) { return java.util.Collections.emptyMap(); }
    @Override public List<com.petshop.orderhub.entity.OrderUnified> getOrdersAutoReleaseFunds(LocalDateTime threshold) { return java.util.Collections.emptyList(); }
    @Override public PmsAppointment getById(Integer id) { return null; }
    @Override public void updateById(PmsAppointment appointment) {  }
}
