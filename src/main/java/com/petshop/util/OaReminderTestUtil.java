package com.petshop.util;

import com.petshop.entity.OaReminder;
import com.petshop.mapper.OaReminderMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * OA 提醒测试工具类
 * 用于生成测试提醒消息
 */
@Component
public class OaReminderTestUtil {

    @Autowired
    private OaReminderMapper reminderMapper;

    /**
     * 生成审批提醒
     */
    public void generateApprovalReminder(Long userId, String title, Integer relatedId) {
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.APPROVAL);
        reminder.setRelatedType("APPROVAL");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("您有一个审批待处理：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
    }

    /**
     * 生成会议提醒
     */
    public void generateMeetingReminder(Long userId, String title, Integer relatedId) {
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.MEETING);
        reminder.setRelatedType("MEETING");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("会议即将开始：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
    }

    /**
     * 生成任务提醒
     */
    public void generateTaskReminder(Long userId, String title, Integer relatedId) {
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.TASK);
        reminder.setRelatedType("TASK");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("任务即将到期：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
    }

    /**
     * 生成公文提醒
     */
    public void generateDocumentReminder(Long userId, String title, Integer relatedId) {
        OaReminder reminder = new OaReminder();
        reminder.setReceiverId(userId.intValue());
        reminder.setType(com.petshop.enums.ReminderType.DOCUMENT);
        reminder.setRelatedType("DOCUMENT");
        reminder.setRelatedId(relatedId);
        reminder.setTitle(title);
        reminder.setContent("新公文发布：" + title);
        reminder.setIsRead(false);
        reminder.setRemindAt(LocalDateTime.now());
        reminder.setCreatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
    }

    /**
     * 批量生成测试数据
     */
    public void generateTestReminders(Long userId) {
        generateApprovalReminder(userId, "请假申请审批", 1);
        generateMeetingReminder(userId, "周例会", 1);
        generateTaskReminder(userId, "月度报告提交", 1);
        generateDocumentReminder(userId, "公司通知 2024 年第 1 号", 1);
    }
}
