package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.OperationAttendance;
import com.petshop.entity.OperationUser;
import com.petshop.mapper.OperationAttendanceMapper;
import com.petshop.mapper.OperationUserMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class OperationAttendanceService {

    @Autowired
    private OperationAttendanceMapper operationAttendanceMapper;

    @Autowired
    private OperationUserMapper operationUserMapper;

    public Page<OperationAttendance> getAttendances(Integer userId, LocalDate startDate, 
                                                     LocalDate endDate, String status, 
                                                     int page, int pageSize) {
        Page<OperationAttendance> attendancePage = new Page<>(page, pageSize);
        LambdaQueryWrapper<OperationAttendance> wrapper = new LambdaQueryWrapper<>();
        
        if (userId != null) {
            wrapper.eq(OperationAttendance::getUserId, userId);
        }
        
        if (startDate != null) {
            wrapper.ge(OperationAttendance::getAttendanceDate, startDate);
        }
        
        if (endDate != null) {
            wrapper.le(OperationAttendance::getAttendanceDate, endDate);
        }
        
        if (status != null && !status.trim().isEmpty()) {
            wrapper.eq(OperationAttendance::getAttendanceStatus, status);
        }
        
        wrapper.orderByDesc(OperationAttendance::getAttendanceDate);
        wrapper.orderByDesc(OperationAttendance::getId);
        return operationAttendanceMapper.selectPage(attendancePage, wrapper);
    }

    public OperationAttendance findById(Integer id) {
        OperationAttendance attendance = operationAttendanceMapper.selectById(id);
        if (attendance != null) {
            OperationUser user = operationUserMapper.selectById(attendance.getUserId());
            attendance.setUser(user);
        }
        return attendance;
    }

    @Transactional
    public OperationAttendance clockIn(Integer userId, String type, String location, String remark) {
        LocalDate today = LocalDate.now();
        
        LambdaQueryWrapper<OperationAttendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationAttendance::getUserId, userId);
        wrapper.eq(OperationAttendance::getAttendanceDate, today);
        OperationAttendance attendance = operationAttendanceMapper.selectOne(wrapper);
        
        if (attendance == null) {
            attendance = new OperationAttendance();
            attendance.setUserId(userId);
            attendance.setAttendanceDate(today);
            attendance.setClockInTime(LocalDateTime.now());
            attendance.setLocation(location);
            attendance.setRemark(remark);
            attendance.setAttendanceStatus("normal");
            attendance.setCreatedAt(LocalDateTime.now());
            attendance.setUpdatedAt(LocalDateTime.now());
            operationAttendanceMapper.insert(attendance);
        } else if ("clock_out".equals(type)) {
            attendance.setClockOutTime(LocalDateTime.now());
            
            if (attendance.getClockInTime() != null) {
                long minutes = ChronoUnit.MINUTES.between(attendance.getClockInTime(), attendance.getClockOutTime());
                BigDecimal hours = BigDecimal.valueOf(minutes / 60.0).setScale(2, BigDecimal.ROUND_HALF_UP);
                attendance.setWorkHours(hours);
            }
            
            attendance.setUpdatedAt(LocalDateTime.now());
            operationAttendanceMapper.updateById(attendance);
        }
        
        return attendance;
    }

    public List<OperationAttendance> getMonthlyStats(Integer userId, String yearMonth) {
        LocalDate startDate = LocalDate.parse(yearMonth + "-01");
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        
        LambdaQueryWrapper<OperationAttendance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OperationAttendance::getUserId, userId);
        wrapper.between(OperationAttendance::getAttendanceDate, startDate, endDate);
        
        return operationAttendanceMapper.selectList(wrapper);
    }

    public AttendanceStats getStats(Integer userId, LocalDate startDate, LocalDate endDate) {
        List<OperationAttendance> attendances = getAttendancesList(userId, startDate, endDate);
        
        AttendanceStats stats = new AttendanceStats();
        stats.setTotalDays(attendances.size());
        
        long normalCount = attendances.stream()
                .filter(a -> "normal".equals(a.getAttendanceStatus()))
                .count();
        long lateCount = attendances.stream()
                .filter(a -> "late".equals(a.getAttendanceStatus()))
                .count();
        long earlyLeaveCount = attendances.stream()
                .filter(a -> "early_leave".equals(a.getAttendanceStatus()))
                .count();
        long absentCount = attendances.stream()
                .filter(a -> "absent".equals(a.getAttendanceStatus()))
                .count();
        
        stats.setNormalDays((int) normalCount);
        stats.setLateDays((int) lateCount);
        stats.setEarlyLeaveDays((int) earlyLeaveCount);
        stats.setAbsentDays((int) absentCount);
        
        BigDecimal totalHours = attendances.stream()
                .map(OperationAttendance::getWorkHours)
                .filter(h -> h != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.setTotalWorkHours(totalHours);
        
        return stats;
    }

    private List<OperationAttendance> getAttendancesList(Integer userId, LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<OperationAttendance> wrapper = new LambdaQueryWrapper<>();
        if (userId != null) {
            wrapper.eq(OperationAttendance::getUserId, userId);
        }
        wrapper.between(OperationAttendance::getAttendanceDate, startDate, endDate);
        return operationAttendanceMapper.selectList(wrapper);
    }

    @lombok.Data
    public static class AttendanceStats {
        private int totalDays;
        private int normalDays;
        private int lateDays;
        private int earlyLeaveDays;
        private int absentDays;
        private BigDecimal totalWorkHours;
    }
}
