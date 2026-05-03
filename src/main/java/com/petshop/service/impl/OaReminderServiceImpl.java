package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.OaReminder;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.service.OaReminderService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OaReminderServiceImpl extends ServiceImpl<OaReminderMapper, OaReminder> implements OaReminderService {

    private final OaReminderMapper reminderMapper;

    public OaReminderServiceImpl(OaReminderMapper reminderMapper) {
        this.reminderMapper = reminderMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createReminder(Long userId, String reminderType, String title, String content, Long relatedId) {
        OaReminder reminder = new OaReminder();
        reminder.setUserId(userId != null ? userId.intValue() : null);
        reminder.setReminderType(reminderType);
        reminder.setTitle(title);
        reminder.setContent(content);
        reminder.setRelatedId(relatedId != null ? relatedId.intValue() : null);
        reminder.setIsRead(false);
        
        save(reminder);
        return reminder.getId() != null ? reminder.getId().longValue() : null;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAsRead(Long reminderId, Long userId) {
        OaReminder reminder = getById(reminderId);
        if (reminder == null) {
            return false;
        }
        if (!userId.equals(reminder.getUserId())) {
            return false;
        }
        
        reminder.setIsRead(true);
        updateById(reminder);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean markAllAsRead(Long userId, String reminderType) {
        List<OaReminder> reminders = list(new LambdaQueryWrapper<OaReminder>()
            .eq(OaReminder::getUserId, userId)
            .eq(OaReminder::getIsRead, false));
        
        if (reminderType != null && !reminderType.isEmpty()) {
            reminders = list(new LambdaQueryWrapper<OaReminder>()
                .eq(OaReminder::getUserId, userId)
                .eq(OaReminder::getReminderType, reminderType)
                .eq(OaReminder::getIsRead, false));
        }
        
        for (OaReminder reminder : reminders) {
            reminder.setIsRead(true);
            updateById(reminder);
        }
        
        return true;
    }

    @Override
    public int getUnreadCount(Long userId) {
        return reminderMapper.countUnread(userId);
    }

    @Override
    public int getUnreadCountByType(Long userId, String reminderType) {
        return reminderMapper.countUnread(userId);
    }

    @Override
    public List<OaReminder> getMyReminders(Long userId, String reminderType, Boolean isRead, int limit) {
        LambdaQueryWrapper<OaReminder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaReminder::getUserId, userId);
        
        if (reminderType != null && !reminderType.isEmpty()) {
            wrapper.eq(OaReminder::getReminderType, reminderType);
        }
        
        if (isRead != null) {
            wrapper.eq(OaReminder::getIsRead, isRead);
        }
        
        wrapper.orderByDesc(OaReminder::getCreatedAt);
        
        if (limit > 0) {
            wrapper.last("LIMIT " + limit);
        }
        
        return list(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean clearReadReminders(Long userId) {
        return reminderMapper.clearOldReadReminders(userId) > 0;
    }

    @Transactional(rollbackFor = Exception.class)
    public boolean deleteReminder(Long reminderId, Long userId) {
        OaReminder reminder = getById(reminderId);
        if (reminder == null) {
            return false;
        }
        if (!userId.equals(reminder.getUserId())) {
            return false;
        }
        
        removeById(reminderId);
        return true;
    }
}
