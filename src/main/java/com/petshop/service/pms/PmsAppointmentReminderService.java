package com.petshop.service.pms;

import com.petshop.dto.pms.AppointmentReminderRequest;
import com.petshop.entity.pms.PmsAppointmentReminder;

import java.util.List;

public interface PmsAppointmentReminderService {
    
    List<PmsAppointmentReminder> getReminders(Integer merchantId, Integer appointmentId);
    
    PmsAppointmentReminder sendReminder(Integer merchantId, Integer appointmentId, AppointmentReminderRequest request);
    
    void sendPendingReminders();
    
    void scheduleReminder(Integer merchantId, Integer appointmentId);
}
