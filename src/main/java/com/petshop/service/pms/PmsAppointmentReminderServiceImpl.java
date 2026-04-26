package com.petshop.service.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.pms.AppointmentReminderRequest;
import com.petshop.entity.pms.PmsAppointment;
import com.petshop.entity.pms.PmsAppointmentReminder;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsAppointmentMapper;
import com.petshop.mapper.pms.PmsAppointmentReminderMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
public class PmsAppointmentReminderServiceImpl implements PmsAppointmentReminderService {

    @Autowired
    private PmsAppointmentReminderMapper reminderMapper;

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

    @Override
    public List<PmsAppointmentReminder> getReminders(Integer merchantId, Integer appointmentId) {
        return reminderMapper.selectByAppointmentId(merchantId, appointmentId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointmentReminder sendReminder(Integer merchantId, Integer appointmentId, AppointmentReminderRequest request) {
        PmsAppointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null || !appointment.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("预约不存在");
        }

        PmsAppointmentReminder reminder = new PmsAppointmentReminder();
        reminder.setMerchantId(merchantId);
        reminder.setAppointmentId(appointmentId);
        reminder.setReminderType(request.getReminderType());
        reminder.setReminderTime(request.getReminderTime());
        reminder.setReminderContent(request.getReminderContent());
        reminder.setSendStatus("pending");

        reminderMapper.insert(reminder);

        sendReminderSync(reminder);

        return reminder;
    }

    @Override
    @Scheduled(cron = "0 */5 * * * ?")
    @Transactional(rollbackFor = Exception.class)
    public void sendPendingReminders() {
        log.info("开始执行定时任务：发送待发送的预约提醒");

        List<PmsAppointmentReminder> pendingReminders = reminderMapper.selectPendingReminders(LocalDateTime.now());

        for (PmsAppointmentReminder reminder : pendingReminders) {
            try {
                sendReminderSync(reminder);
            } catch (Exception e) {
                log.error("发送提醒失败：reminderId={}, error={}", reminder.getId(), e.getMessage());
                reminder.setSendStatus("failed");
                reminderMapper.updateById(reminder);
            }
        }

        log.info("定时任务执行完成，共发送 {} 条提醒", pendingReminders.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void scheduleReminder(Integer merchantId, Integer appointmentId) {
        PmsAppointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null || !appointment.getMerchantId().equals(merchantId)) {
            return;
        }

        LocalDateTime appointmentDateTime = LocalDateTime.of(
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime()
        );

        LocalDateTime reminderTime = appointmentDateTime.minusHours(24);

        if (reminderTime.isAfter(LocalDateTime.now())) {
            PmsAppointmentReminder reminder = new PmsAppointmentReminder();
            reminder.setMerchantId(merchantId);
            reminder.setAppointmentId(appointmentId);
            reminder.setReminderType("WeChat");
            reminder.setReminderTime(reminderTime);
            reminder.setReminderContent("您有一个预约将在 24 小时后开始，请准时到达。");
            reminder.setSendStatus("pending");

            reminderMapper.insert(reminder);
            log.info("已设置预约提醒：appointmentId={}, reminderTime={}", appointmentId, reminderTime);
        }
    }

    private void sendReminderSync(PmsAppointmentReminder reminder) {
        log.info("发送提醒：reminderId={}, type={}, content={}",
                reminder.getId(), reminder.getReminderType(), reminder.getReminderContent());

        reminder.setSendStatus("success");
        reminderMapper.updateById(reminder);

        PmsAppointment appointment = appointmentMapper.selectById(reminder.getAppointmentId());
        if (appointment != null) {
            appointment.setReminderSent(true);
            appointment.setReminderTime(LocalDateTime.now());
            appointmentMapper.updateById(appointment);
        }
    }
}
