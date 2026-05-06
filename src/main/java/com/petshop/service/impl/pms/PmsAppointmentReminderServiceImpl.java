package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsAppointmentReminder;
import com.petshop.service.impl.pms.PmsAppointmentReminderServiceImpl;


import com.petshop.dto.pms.AppointmentReminderRequest;
import com.petshop.service.pms.PmsAppointmentReminderService;


import org.springframework.stereotype.Service;
import java.util.List;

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
        // TODO: implement
    }

    @Override
    public void scheduleReminder(Integer merchantId, Integer appointmentId) {
        // TODO: implement
    }
}
