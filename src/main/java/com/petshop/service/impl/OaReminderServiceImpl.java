package com.petshop.service.impl;

import com.petshop.entity.OaReminder;
import com.petshop.service.impl.OaReminderServiceImpl;


import com.petshop.service.OaReminderService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OaReminderServiceImpl implements OaReminderService {

    @Override
    public Long createReminder(Long userId, String reminderType, String title, String content, Long relatedId) {
        return 0;
    }

    @Override
    public boolean markAsRead(Long reminderId, Long userId) {
        return false;
    }

    @Override
    public boolean markAllAsRead(Long userId, String reminderType) {
        return false;
    }

    @Override
    public int getUnreadCount(Long userId) {
        return 0;
    }

    @Override
    public int getUnreadCountByType(Long userId, String reminderType) {
        return 0;
    }

    @Override
    public List<OaReminder> getMyReminders(Long userId, String reminderType, Boolean isRead, int limit) {
        return List.of();
    }

    @Override
    public boolean clearReadReminders(Long userId) {
        return false;
    }
}
