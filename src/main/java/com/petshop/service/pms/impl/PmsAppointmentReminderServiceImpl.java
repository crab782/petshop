package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsAppointmentReminderService;
import com.petshop.dto.pms.AppointmentReminderRequest;
import com.petshop.entity.pms.PmsAppointmentReminder;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class PmsAppointmentReminderServiceImpl implements PmsAppointmentReminderService {

    @Override
    public List<PmsAppointmentReminder> getReminders(Integer merchantId, Integer appointmentId) {
        return List.of();
    }

    @Override
    public PmsAppointmentReminder sendReminder(Integer merchantId, Integer appointmentId, AppointmentReminderRequest request) {
        return null;
    }

    @Override
    public void sendPendingReminders() {
        // TODO
    }

    @Override
    public void scheduleReminder(Integer merchantId, Integer appointmentId) {
        // TODO
    }

}