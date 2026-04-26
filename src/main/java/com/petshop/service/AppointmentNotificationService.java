package com.petshop.service;

import com.petshop.entity.Appointment;
import com.petshop.entity.Notification;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.NotificationMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class AppointmentNotificationService {

    private static final Logger logger = LoggerFactory.getLogger(AppointmentNotificationService.class);
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private NotificationMapper notificationMapper;

    @Scheduled(cron = "0 0 20 * * ?")
    @Transactional
    public void sendDayBeforeReminder() {
        logger.info("开始执行明日预约提醒任务...");
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        List<Appointment> appointments = appointmentMapper.selectByDateWithRelations(tomorrow, "paid");
        
        int count = 0;
        for (Appointment appointment : appointments) {
            try {
                sendNotification(
                    appointment.getUserId(),
                    "appointment_reminder",
                    "预约提醒",
                    buildDayBeforeContent(appointment)
                );
                count++;
            } catch (Exception e) {
                logger.error("发送明日预约提醒失败，预约ID: {}", appointment.getId(), e);
            }
        }
        logger.info("明日预约提醒任务完成，共发送 {} 条通知", count);
    }

    @Scheduled(cron = "0 0 8 * * ?")
    @Transactional
    public void sendSameDayReminder() {
        logger.info("开始执行今日预约提醒任务...");
        LocalDate today = LocalDate.now();
        List<Appointment> appointments = appointmentMapper.selectByDateWithRelations(today, "paid");
        
        int count = 0;
        for (Appointment appointment : appointments) {
            try {
                sendNotification(
                    appointment.getUserId(),
                    "appointment_reminder",
                    "今日预约提醒",
                    buildSameDayContent(appointment)
                );
                count++;
            } catch (Exception e) {
                logger.error("发送今日预约提醒失败，预约ID: {}", appointment.getId(), e);
            }
        }
        logger.info("今日预约提醒任务完成，共发送 {} 条通知", count);
    }

    @Transactional
    public void sendCheckInReminder(Integer appointmentId) {
        Appointment appointment = appointmentMapper.selectByIdWithRelations(appointmentId);
        if (appointment == null) {
            logger.warn("预约不存在，ID: {}", appointmentId);
            return;
        }
        
        sendNotification(
            appointment.getUserId(),
            "check_in_reminder",
            "签到提醒",
            "您的预约即将开始，请尽快签到。"
        );
        logger.info("已发送签到提醒，预约ID: {}", appointmentId);
    }

    @Transactional
    public void sendCallNotification(Integer appointmentId, Integer queueNumber) {
        Appointment appointment = appointmentMapper.selectByIdWithRelations(appointmentId);
        if (appointment == null) {
            logger.warn("预约不存在，ID: {}", appointmentId);
            return;
        }
        
        String content = String.format("轮到您了！排队号%d，请前往服务。", queueNumber);
        sendNotification(
            appointment.getUserId(),
            "call_notification",
            "叫号通知",
            content
        );
        logger.info("已发送叫号通知，预约ID: {}, 排队号: {}", appointmentId, queueNumber);
    }

    @Transactional
    public void sendCancellationNotice(Integer appointmentId, String reason, BigDecimal refundAmount) {
        Appointment appointment = appointmentMapper.selectByIdWithRelations(appointmentId);
        if (appointment == null) {
            logger.warn("预约不存在，ID: {}", appointmentId);
            return;
        }
        
        String content = String.format("您的预约已取消。原因：%s。退款金额：%.2f元。", 
            reason, refundAmount);
        sendNotification(
            appointment.getUserId(),
            "cancellation_notice",
            "预约取消通知",
            content
        );
        logger.info("已发送取消通知，预约ID: {}", appointmentId);
    }

    @Transactional
    public void sendNoShowNotice(Integer appointmentId) {
        Appointment appointment = appointmentMapper.selectByIdWithRelations(appointmentId);
        if (appointment == null) {
            logger.warn("预约不存在，ID: {}", appointmentId);
            return;
        }
        
        sendNotification(
            appointment.getUserId(),
            "no_show_notice",
            "爽约通知",
            "您未按时签到，已记录爽约。多次爽约将被限制预约。"
        );
        logger.info("已发送爽约通知，预约ID: {}", appointmentId);
    }

    @Transactional
    public void sendBanNotice(Integer userId, LocalDateTime banEnd, String reason) {
        String content = String.format("由于%s，您的预约功能已被暂停至%s。", 
            reason, banEnd.format(DATE_TIME_FORMATTER));
        sendNotification(
            userId,
            "ban_notice",
            "预约限制通知",
            content
        );
        logger.info("已发送禁用通知，用户ID: {}", userId);
    }

    private void sendNotification(Integer userId, String type, String title, String content) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setType(type);
        notification.setTitle(title);
        notification.setSummary(content.length() > 50 ? content.substring(0, 50) + "..." : content);
        notification.setContent(content);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        notificationMapper.insert(notification);
    }

    private String buildDayBeforeContent(Appointment appointment) {
        String serviceName = appointment.getService() != null ? appointment.getService().getName() : "未知服务";
        String merchantName = appointment.getMerchant() != null ? appointment.getMerchant().getName() : "未知商家";
        String timeStr = appointment.getAppointmentTime().format(TIME_FORMATTER);
        
        return String.format("您预约的%s将于明天%s在%s进行，请准时到达。", 
            serviceName, timeStr, merchantName);
    }

    private String buildSameDayContent(Appointment appointment) {
        String serviceName = appointment.getService() != null ? appointment.getService().getName() : "未知服务";
        String merchantName = appointment.getMerchant() != null ? appointment.getMerchant().getName() : "未知商家";
        String timeStr = appointment.getAppointmentTime().format(TIME_FORMATTER);
        
        return String.format("您今天%s在%s有%s预约，请提前到达签到。", 
            timeStr, merchantName, serviceName);
    }
}
