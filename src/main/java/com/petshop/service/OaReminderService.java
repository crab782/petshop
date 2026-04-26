package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.OaReminder;

import java.util.List;

public interface OaReminderService extends IService<OaReminder> {
    
    Long createReminder(Long userId, String reminderType, String title, String content, Long relatedId);
    
    boolean markAsRead(Long reminderId, Long userId);
    
    boolean markAllAsRead(Long userId, String reminderType);
    
    int getUnreadCount(Long userId);
    
    int getUnreadCountByType(Long userId, String reminderType);
    
    List<OaReminder> getMyReminders(Long userId, String reminderType, Boolean isRead, int limit);
    
    boolean clearReadReminders(Long userId);
}
