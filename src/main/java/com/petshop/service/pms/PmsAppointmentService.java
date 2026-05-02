package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsAppointment;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

public interface PmsAppointmentService {
    
    List<PmsAppointment> getAppointmentList(Integer merchantId, AppointmentListQuery query);
    
    PmsAppointment getAppointmentById(Integer merchantId, Integer id);
    
    PmsAppointment createAppointment(Integer merchantId, AppointmentCreateRequest request);
    
    PmsAppointment updateAppointment(Integer merchantId, Integer id, AppointmentUpdateRequest request);
    
    void cancelAppointment(Integer merchantId, Integer id, String reason);
    
    PmsAppointment confirmAppointment(Integer merchantId, Integer id);
    
    PmsAppointment allocateTechnician(Integer merchantId, Integer id, AppointmentAllocateRequest request);
    
    boolean checkConflict(Integer merchantId, Integer technicianId, LocalDate date, LocalTime time, Integer excludeId);
    
    List<PmsAppointment> getCalendarData(Integer merchantId, AppointmentCalendarQuery query);
    
    Map<String, Object> getAppointmentStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取需要自动释放资金的订单列表
     *
     * @param threshold 时间阈值
     * @return 订单列表
     */
    List<com.petshop.orderhub.entity.OrderUnified> getOrdersAutoReleaseFunds(LocalDateTime threshold);

    PmsAppointment getById(Integer id);

    void updateById(PmsAppointment appointment);
}
