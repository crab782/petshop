package com.petshop.service.impl;

import com.petshop.service.OaReminderService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.OaReminder;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaReminderServiceImpl extends ServiceImpl<BaseMapper<OaReminder>, OaReminder> implements OaReminderService {

    public OaReminderServiceImpl() { super(); }

    @Override
    public Long createReminder(Long userId, String reminderType, String title, String content, Long relatedId) {
        return 0L;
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