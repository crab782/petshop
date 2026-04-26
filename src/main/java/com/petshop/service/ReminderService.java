package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Reminder;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.ReminderMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ReminderService {

    @Autowired
    private ReminderMapper reminderMapper;

    public Reminder create(Reminder reminder) {
        reminder.setStatus("pending");
        reminder.setCreatedAt(LocalDateTime.now());
        reminder.setUpdatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
        return reminder;
    }

    public Reminder findById(Integer id) {
        Reminder reminder = reminderMapper.selectById(id);
        if (reminder == null) {
            throw new ResourceNotFoundException("提醒", "id", id);
        }
        return reminder;
    }

    public List<Reminder> findByUserId(Integer userId) {
        return reminderMapper.selectList(
            new LambdaQueryWrapper<Reminder>()
                .eq(Reminder::getUserId, userId)
                .orderByDesc(Reminder::getReminderDate)
        );
    }

    public List<Reminder> findByPetId(Integer petId) {
        return reminderMapper.selectByPetId(petId);
    }

    public List<Reminder> findPendingReminders(Integer userId) {
        return reminderMapper.selectPendingByUserId(userId);
    }

    public List<Reminder> findPendingRemindersByDate(LocalDate date) {
        return reminderMapper.selectList(
            new LambdaQueryWrapper<Reminder>()
                .eq(Reminder::getStatus, "pending")
                .eq(Reminder::getReminderDate, date)
        );
    }

    public Map<String, Object> findByUserIdWithPage(Integer userId, String reminderType, String status,
                                                      LocalDate startDate, LocalDate endDate,
                                                      int page, int size) {
        LambdaQueryWrapper<Reminder> wrapper = new LambdaQueryWrapper<Reminder>()
            .eq(Reminder::getUserId, userId)
            .orderByDesc(Reminder::getReminderDate);

        if (reminderType != null && !reminderType.isEmpty()) {
            wrapper.eq(Reminder::getReminderType, reminderType);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Reminder::getStatus, status);
        }
        if (startDate != null) {
            wrapper.ge(Reminder::getReminderDate, startDate);
        }
        if (endDate != null) {
            wrapper.le(Reminder::getReminderDate, endDate);
        }

        Page<Reminder> reminderPage = reminderMapper.selectPage(
            new Page<>(page, size), wrapper
        );

        Map<String, Object> result = new HashMap<>();
        result.put("data", reminderPage.getRecords());
        result.put("total", reminderPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) reminderPage.getTotal() / size));
        return result;
    }

    public Reminder createReminderForUserPet(Integer userId, Integer petId, String reminderType,
                                              LocalDate reminderDate, String message) {
        Reminder reminder = new Reminder();
        reminder.setUserId(userId);
        reminder.setPetId(petId);
        reminder.setReminderType(reminderType);
        reminder.setReminderDate(reminderDate);
        reminder.setMessage(message);
        reminder.setStatus("pending");
        reminder.setCreatedAt(LocalDateTime.now());
        reminder.setUpdatedAt(LocalDateTime.now());
        reminderMapper.insert(reminder);
        return reminder;
    }

    @Transactional
    public Reminder markAsSent(Integer id) {
        Reminder reminder = findById(id);
        if (!"pending".equals(reminder.getStatus())) {
            throw new BadRequestException("该提醒已处理或已发送");
        }
        reminder.setStatus("sent");
        reminder.setUpdatedAt(LocalDateTime.now());
        reminderMapper.updateById(reminder);
        return reminder;
    }

    @Transactional
    public Reminder markAsCompleted(Integer id) {
        Reminder reminder = findById(id);
        reminder.setStatus("completed");
        reminder.setUpdatedAt(LocalDateTime.now());
        reminderMapper.updateById(reminder);
        return reminder;
    }

    public Reminder update(Integer id, Reminder reminder) {
        Reminder existing = findById(id);
        reminder.setId(id);
        reminder.setCreatedAt(existing.getCreatedAt());
        reminder.setUpdatedAt(LocalDateTime.now());
        reminderMapper.updateById(reminder);
        return reminder;
    }

    public void delete(Integer id) {
        findById(id);
        reminderMapper.deleteById(id);
    }

    @Scheduled(cron = "0 0 8 * * ?")
    public void processDailyReminders() {
        LocalDate today = LocalDate.now();
        List<Reminder> pendingReminders = findPendingRemindersByDate(today);
        for (Reminder reminder : pendingReminders) {
            reminder.setStatus("sent");
            reminder.setUpdatedAt(LocalDateTime.now());
            reminderMapper.updateById(reminder);
        }
    }
}
