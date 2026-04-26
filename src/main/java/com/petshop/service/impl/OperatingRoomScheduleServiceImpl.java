package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.MedicalRecord;
import com.petshop.entity.OperatingRoomSchedule;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MedicalRecordMapper;
import com.petshop.mapper.OperatingRoomScheduleMapper;
import com.petshop.service.OperatingRoomScheduleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OperatingRoomScheduleServiceImpl extends ServiceImpl<OperatingRoomScheduleMapper, OperatingRoomSchedule> implements OperatingRoomScheduleService {

    @Autowired
    private OperatingRoomScheduleMapper operatingRoomScheduleMapper;

    @Autowired
    private MedicalRecordMapper medicalRecordMapper;

    @Override
    @Transactional
    public OperatingRoomSchedule scheduleSurgery(Integer medicalRecordId, String roomNumber, LocalDate scheduledDate, 
                                                  LocalTime startTime, LocalTime endTime, Integer surgeonId, String notes) {
        if (medicalRecordId == null) {
            throw new BadRequestException("病历ID不能为空");
        }

        if (roomNumber == null || roomNumber.isEmpty()) {
            throw new BadRequestException("手术室编号不能为空");
        }

        if (scheduledDate == null) {
            throw new BadRequestException("手术日期不能为空");
        }

        if (startTime == null || endTime == null) {
            throw new BadRequestException("手术开始和结束时间不能为空");
        }

        if (endTime.isBefore(startTime) || endTime.equals(startTime)) {
            throw new BadRequestException("手术结束时间必须晚于开始时间");
        }

        if (surgeonId == null) {
            throw new BadRequestException("主刀医生ID不能为空");
        }

        MedicalRecord medicalRecord = medicalRecordMapper.selectById(medicalRecordId);
        if (medicalRecord == null) {
            throw new ResourceNotFoundException("病历", "id", medicalRecordId);
        }

        Map<String, Object> conflictResult = checkConflict(roomNumber, scheduledDate, startTime, endTime);
        if ((Boolean) conflictResult.get("hasConflict")) {
            throw new BadRequestException((String) conflictResult.get("conflictMessage"));
        }

        OperatingRoomSchedule schedule = new OperatingRoomSchedule();
        schedule.setMedicalRecordId(medicalRecordId);
        schedule.setRoomNumber(roomNumber);
        schedule.setScheduledDate(scheduledDate);
        schedule.setStartTime(startTime);
        schedule.setEndTime(endTime);
        schedule.setSurgeonId(surgeonId);
        schedule.setStatus("scheduled");
        schedule.setNotes(notes);

        operatingRoomScheduleMapper.insert(schedule);
        return operatingRoomScheduleMapper.selectById(schedule.getId());
    }

    @Override
    @Transactional
    public OperatingRoomSchedule cancelSurgery(Integer scheduleId, String reason) {
        OperatingRoomSchedule schedule = findById(scheduleId);

        if (!"scheduled".equals(schedule.getStatus())) {
            throw new BadRequestException("只有已安排的手术才能取消");
        }

        schedule.setStatus("cancelled");
        if (reason != null && !reason.isEmpty()) {
            String existingNotes = schedule.getNotes() != null ? schedule.getNotes() : "";
            schedule.setNotes(existingNotes + " [取消原因: " + reason + "]");
        }

        operatingRoomScheduleMapper.updateById(schedule);
        return operatingRoomScheduleMapper.selectById(scheduleId);
    }

    @Override
    @Transactional
    public OperatingRoomSchedule completeSurgery(Integer scheduleId) {
        OperatingRoomSchedule schedule = findById(scheduleId);

        if (!"scheduled".equals(schedule.getStatus())) {
            throw new BadRequestException("只有已安排的手术才能标记为完成");
        }

        schedule.setStatus("completed");
        operatingRoomScheduleMapper.updateById(schedule);
        return operatingRoomScheduleMapper.selectById(scheduleId);
    }

    @Override
    public OperatingRoomSchedule findById(Integer id) {
        if (id == null) {
            throw new BadRequestException("手术安排ID不能为空");
        }

        OperatingRoomSchedule schedule = operatingRoomScheduleMapper.selectById(id);
        if (schedule == null) {
            throw new ResourceNotFoundException("手术室安排", "id", id);
        }
        return schedule;
    }

    @Override
    public List<OperatingRoomSchedule> findByDate(LocalDate date) {
        if (date == null) {
            throw new BadRequestException("日期不能为空");
        }
        return operatingRoomScheduleMapper.selectByDate(date);
    }

    @Override
    public List<OperatingRoomSchedule> findByRoomNumber(String roomNumber) {
        if (roomNumber == null || roomNumber.isEmpty()) {
            throw new BadRequestException("手术室编号不能为空");
        }

        LambdaQueryWrapper<OperatingRoomSchedule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperatingRoomSchedule::getRoomNumber, roomNumber);
        wrapper.orderByDesc(OperatingRoomSchedule::getScheduledDate);
        wrapper.orderByAsc(OperatingRoomSchedule::getStartTime);

        return operatingRoomScheduleMapper.selectList(wrapper);
    }

    @Override
    public List<OperatingRoomSchedule> findByRoomNumberAndDate(String roomNumber, LocalDate date) {
        if (roomNumber == null || roomNumber.isEmpty()) {
            throw new BadRequestException("手术室编号不能为空");
        }
        if (date == null) {
            throw new BadRequestException("日期不能为空");
        }

        return operatingRoomScheduleMapper.selectByRoomAndDate(roomNumber, date);
    }

    @Override
    public IPage<OperatingRoomSchedule> findByDate(LocalDate date, int page, int size) {
        if (date == null) {
            throw new BadRequestException("日期不能为空");
        }

        Page<OperatingRoomSchedule> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<OperatingRoomSchedule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperatingRoomSchedule::getScheduledDate, date);
        wrapper.orderByAsc(OperatingRoomSchedule::getStartTime);

        return operatingRoomScheduleMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public IPage<OperatingRoomSchedule> findByStatus(String status, int page, int size) {
        if (status == null || status.isEmpty()) {
            throw new BadRequestException("状态不能为空");
        }

        Page<OperatingRoomSchedule> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<OperatingRoomSchedule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperatingRoomSchedule::getStatus, status);
        wrapper.orderByDesc(OperatingRoomSchedule::getScheduledDate);

        return operatingRoomScheduleMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public IPage<OperatingRoomSchedule> findAll(int page, int size) {
        Page<OperatingRoomSchedule> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<OperatingRoomSchedule> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(OperatingRoomSchedule::getScheduledDate);

        return operatingRoomScheduleMapper.selectPage(pageParam, wrapper);
    }

    @Override
    @Transactional
    public OperatingRoomSchedule updateSchedule(OperatingRoomSchedule schedule) {
        if (schedule.getId() == null) {
            throw new BadRequestException("手术安排ID不能为空");
        }

        OperatingRoomSchedule existingSchedule = findById(schedule.getId());
        if (existingSchedule == null) {
            throw new ResourceNotFoundException("手术室安排", "id", schedule.getId());
        }

        if (!"scheduled".equals(existingSchedule.getStatus())) {
            throw new BadRequestException("只有已安排的手术才能修改");
        }

        if (schedule.getRoomNumber() != null && schedule.getScheduledDate() != null && 
            schedule.getStartTime() != null && schedule.getEndTime() != null) {
            Map<String, Object> conflictResult = checkConflict(
                schedule.getRoomNumber(), schedule.getScheduledDate(), 
                schedule.getStartTime(), schedule.getEndTime()
            );
            if ((Boolean) conflictResult.get("hasConflict")) {
                List<Map<String, Object>> conflicts = (List<Map<String, Object>>) conflictResult.get("conflicts");
                boolean hasOtherConflict = conflicts.stream()
                    .anyMatch(c -> !c.get("scheduleId").equals(schedule.getId()));
                if (hasOtherConflict) {
                    throw new BadRequestException("时间冲突: " + conflictResult.get("conflictMessage"));
                }
            }
        }

        operatingRoomScheduleMapper.updateById(schedule);
        return operatingRoomScheduleMapper.selectById(schedule.getId());
    }

    @Override
    @Transactional
    public boolean deleteSchedule(Integer id) {
        OperatingRoomSchedule schedule = findById(id);

        if (!"scheduled".equals(schedule.getStatus()) && !"cancelled".equals(schedule.getStatus())) {
            throw new BadRequestException("只有已安排或已取消的手术才能删除");
        }

        return operatingRoomScheduleMapper.deleteById(id) > 0;
    }

    @Override
    public boolean isRoomAvailable(String roomNumber, LocalDate date, LocalTime startTime, LocalTime endTime) {
        Map<String, Object> conflictResult = checkConflict(roomNumber, date, startTime, endTime);
        return !(Boolean) conflictResult.get("hasConflict");
    }

    @Override
    public Map<String, Object> checkRoomAvailability(String roomNumber, LocalDate date) {
        if (roomNumber == null || roomNumber.isEmpty()) {
            throw new BadRequestException("手术室编号不能为空");
        }
        if (date == null) {
            throw new BadRequestException("日期不能为空");
        }

        List<OperatingRoomSchedule> schedules = operatingRoomScheduleMapper.selectByRoomAndDate(roomNumber, date);

        List<Map<String, Object>> timeSlots = new ArrayList<>();
        LocalTime workStartTime = LocalTime.of(8, 0);
        LocalTime workEndTime = LocalTime.of(18, 0);

        LocalTime currentSlotStart = workStartTime;
        for (OperatingRoomSchedule schedule : schedules) {
            if (schedule.getStartTime().isAfter(currentSlotStart)) {
                Map<String, Object> slot = new HashMap<>();
                slot.put("startTime", currentSlotStart);
                slot.put("endTime", schedule.getStartTime());
                slot.put("available", true);
                timeSlots.add(slot);
            }

            Map<String, Object> slot = new HashMap<>();
            slot.put("startTime", schedule.getStartTime());
            slot.put("endTime", schedule.getEndTime());
            slot.put("available", false);
            slot.put("scheduleId", schedule.getId());
            slot.put("status", schedule.getStatus());
            timeSlots.add(slot);

            if (schedule.getEndTime().isAfter(currentSlotStart)) {
                currentSlotStart = schedule.getEndTime();
            }
        }

        if (currentSlotStart.isBefore(workEndTime)) {
            Map<String, Object> slot = new HashMap<>();
            slot.put("startTime", currentSlotStart);
            slot.put("endTime", workEndTime);
            slot.put("available", true);
            timeSlots.add(slot);
        }

        long availableCount = timeSlots.stream().filter(s -> (Boolean) s.get("available")).count();
        long totalCount = timeSlots.size();

        Map<String, Object> result = new HashMap<>();
        result.put("roomNumber", roomNumber);
        result.put("date", date);
        result.put("timeSlots", timeSlots);
        result.put("availableSlots", availableCount);
        result.put("totalSlots", totalCount);
        result.put("availabilityRate", totalCount > 0 ? 
            BigDecimal.valueOf(availableCount).multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(totalCount), 2, BigDecimal.ROUND_HALF_UP) : 
            BigDecimal.ZERO);

        return result;
    }

    @Override
    public Map<String, Object> checkConflict(String roomNumber, LocalDate date, LocalTime startTime, LocalTime endTime) {
        List<OperatingRoomSchedule> schedules = operatingRoomScheduleMapper.selectByRoomAndDate(roomNumber, date);

        List<Map<String, Object>> conflicts = new ArrayList<>();
        for (OperatingRoomSchedule schedule : schedules) {
            if (!"scheduled".equals(schedule.getStatus()) && !"completed".equals(schedule.getStatus())) {
                continue;
            }

            boolean isOverlap = !endTime.isBefore(schedule.getStartTime()) && 
                               !startTime.isAfter(schedule.getEndTime());

            if (isOverlap) {
                Map<String, Object> conflict = new HashMap<>();
                conflict.put("scheduleId", schedule.getId());
                conflict.put("roomNumber", schedule.getRoomNumber());
                conflict.put("scheduledDate", schedule.getScheduledDate());
                conflict.put("startTime", schedule.getStartTime());
                conflict.put("endTime", schedule.getEndTime());
                conflict.put("status", schedule.getStatus());
                conflicts.add(conflict);
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("hasConflict", !conflicts.isEmpty());
        result.put("conflicts", conflicts);
        result.put("conflictMessage", conflicts.isEmpty() ? "无冲突" : "检测到 " + conflicts.size() + " 个时间冲突");

        return result;
    }

    @Override
    public boolean hasConflict(Integer scheduleId, String roomNumber, LocalDate date, LocalTime startTime, LocalTime endTime) {
        Map<String, Object> conflictResult = checkConflict(roomNumber, date, startTime, endTime);
        
        if (!(Boolean) conflictResult.get("hasConflict")) {
            return false;
        }

        List<Map<String, Object>> conflicts = (List<Map<String, Object>>) conflictResult.get("conflicts");
        return conflicts.stream().anyMatch(c -> !c.get("scheduleId").equals(scheduleId));
    }

    @Override
    public Map<String, Object> getScheduleDetail(Integer scheduleId) {
        OperatingRoomSchedule schedule = findById(scheduleId);
        MedicalRecord medicalRecord = medicalRecordMapper.selectById(schedule.getMedicalRecordId());

        Map<String, Object> result = new HashMap<>();
        result.put("schedule", schedule);
        result.put("medicalRecord", medicalRecord);

        return result;
    }

    @Override
    public Map<String, Object> getScheduleStats() {
        List<OperatingRoomSchedule> allSchedules = operatingRoomScheduleMapper.selectList(null);

        long scheduledCount = allSchedules.stream().filter(s -> "scheduled".equals(s.getStatus())).count();
        long completedCount = allSchedules.stream().filter(s -> "completed".equals(s.getStatus())).count();
        long cancelledCount = allSchedules.stream().filter(s -> "cancelled".equals(s.getStatus())).count();

        long todayCount = allSchedules.stream()
            .filter(s -> s.getScheduledDate().equals(LocalDate.now()))
            .count();

        Map<String, Object> result = new HashMap<>();
        result.put("totalCount", allSchedules.size());
        result.put("scheduledCount", scheduledCount);
        result.put("completedCount", completedCount);
        result.put("cancelledCount", cancelledCount);
        result.put("todayCount", todayCount);

        return result;
    }

    @Override
    public List<OperatingRoomSchedule> findBySurgeonId(Integer surgeonId) {
        if (surgeonId == null) {
            throw new BadRequestException("医生ID不能为空");
        }

        LambdaQueryWrapper<OperatingRoomSchedule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperatingRoomSchedule::getSurgeonId, surgeonId);
        wrapper.orderByDesc(OperatingRoomSchedule::getScheduledDate);

        return operatingRoomScheduleMapper.selectList(wrapper);
    }

    @Override
    public List<OperatingRoomSchedule> findBySurgeonIdAndDate(Integer surgeonId, LocalDate date) {
        if (surgeonId == null) {
            throw new BadRequestException("医生ID不能为空");
        }
        if (date == null) {
            throw new BadRequestException("日期不能为空");
        }

        LambdaQueryWrapper<OperatingRoomSchedule> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperatingRoomSchedule::getSurgeonId, surgeonId);
        wrapper.eq(OperatingRoomSchedule::getScheduledDate, date);
        wrapper.orderByAsc(OperatingRoomSchedule::getStartTime);

        return operatingRoomScheduleMapper.selectList(wrapper);
    }

    @Override
    public IPage<OperatingRoomSchedule> searchSchedules(String keyword, String status, LocalDate startDate, LocalDate endDate, int page, int size) {
        Page<OperatingRoomSchedule> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<OperatingRoomSchedule> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(OperatingRoomSchedule::getRoomNumber, keyword);
        }

        if (status != null && !status.isEmpty()) {
            wrapper.eq(OperatingRoomSchedule::getStatus, status);
        }

        if (startDate != null) {
            wrapper.ge(OperatingRoomSchedule::getScheduledDate, startDate);
        }

        if (endDate != null) {
            wrapper.le(OperatingRoomSchedule::getScheduledDate, endDate);
        }

        wrapper.orderByDesc(OperatingRoomSchedule::getScheduledDate);

        return operatingRoomScheduleMapper.selectPage(pageParam, wrapper);
    }
}
