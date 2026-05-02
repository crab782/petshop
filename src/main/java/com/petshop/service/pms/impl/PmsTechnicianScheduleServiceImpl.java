package com.petshop.service.pms.impl;

import com.petshop.dto.pms.TechnicianScheduleCreateRequest;
import com.petshop.dto.pms.TechnicianScheduleDTO;
import com.petshop.dto.pms.TechnicianScheduleStatsDTO;
import com.petshop.entity.pms.PmsTechnician;
import com.petshop.entity.pms.PmsTechnicianSchedule;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.pms.PmsTechnicianMapper;
import com.petshop.mapper.pms.PmsTechnicianScheduleMapper;
import com.petshop.service.pms.PmsTechnicianScheduleService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import com.petshop.dto.pms.TechnicianScheduleByDateDTO;
import com.petshop.dto.pms.TechnicianScheduleByTechnicianDTO;

@Service
@Slf4j
public class PmsTechnicianScheduleServiceImpl implements PmsTechnicianScheduleService {

    @Autowired
    private PmsTechnicianScheduleMapper scheduleMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    @Override
    public List<TechnicianScheduleDTO> findByMerchantId(Integer merchantId) {
        log.info("查询商家排班列表：merchantId={}", merchantId);
        List<PmsTechnicianSchedule> schedules = scheduleMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianSchedule>()
                .eq(PmsTechnicianSchedule::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianSchedule::getWorkDate)
        );
        return schedules.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<TechnicianScheduleDTO> findByTechnicianId(Integer technicianId, Integer merchantId) {
        log.info("查询技师排班：technicianId={}, merchantId={}", technicianId, merchantId);
        List<PmsTechnicianSchedule> schedules = scheduleMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianSchedule>()
                .eq(PmsTechnicianSchedule::getTechnicianId, technicianId)
                .eq(PmsTechnicianSchedule::getMerchantId, merchantId)
                .orderByDesc(PmsTechnicianSchedule::getWorkDate)
        );
        return schedules.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public List<TechnicianScheduleDTO> findByDateRange(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        log.info("查询日期范围排班：merchantId={}, startDate={}, endDate={}", merchantId, startDate, endDate);
        List<PmsTechnicianSchedule> schedules = scheduleMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianSchedule>()
                .eq(PmsTechnicianSchedule::getMerchantId, merchantId)
                .ge(PmsTechnicianSchedule::getWorkDate, startDate)
                .le(PmsTechnicianSchedule::getWorkDate, endDate)
                .orderByDesc(PmsTechnicianSchedule::getWorkDate)
        );
        return schedules.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public TechnicianScheduleDTO create(Integer merchantId, TechnicianScheduleCreateRequest request) {
        log.info("创建排班：merchantId={}, technicianId={}, workDate={}", merchantId, request.getTechnicianId(), request.getWorkDate());

        PmsTechnician technician = technicianMapper.selectById(request.getTechnicianId());
        if (technician == null || !technician.getMerchantId().equals(merchantId)) {
            throw new BusinessException("技师不存在");
        }

        if (hasScheduleConflict(request.getTechnicianId(), request.getWorkDate(), 
                request.getStartTime(), request.getEndTime(), null)) {
            throw new BusinessException("该时间段已有排班，无法重复排班");
        }

        PmsTechnicianSchedule schedule = new PmsTechnicianSchedule();
        schedule.setMerchantId(merchantId);
        schedule.setTechnicianId(request.getTechnicianId());
        schedule.setWorkDate(request.getWorkDate());
        schedule.setShiftType(request.getShiftType());
        schedule.setStartTime(request.getStartTime());
        schedule.setEndTime(request.getEndTime());
        schedule.setWorkHours(request.getWorkHours());
        schedule.setStatus("scheduled");
        schedule.setNotes(request.getNotes());

        scheduleMapper.insert(schedule);
        log.info("排班创建成功：id={}", schedule.getId());
        return convertToDTO(schedule);
    }

    @Override
    @Transactional
    public void delete(Integer id, Integer merchantId) {
        log.info("删除排班：id={}, merchantId={}", id, merchantId);
        PmsTechnicianSchedule schedule = scheduleMapper.selectById(id);
        if (schedule == null) {
            throw new BusinessException("排班不存在");
        }
        if (!schedule.getMerchantId().equals(merchantId)) {
            throw new BusinessException("无权删除其他商家的排班");
        }

        scheduleMapper.deleteById(id);
        log.info("排班删除成功：id={}", id);
    }

    @Override
    public boolean hasScheduleConflict(Integer technicianId, LocalDate workDate, 
                                       LocalTime startTime, LocalTime endTime, Integer excludeId) {
        log.info("检查排班冲突：technicianId={}, workDate={}, startTime={}, endTime={}", 
                technicianId, workDate, startTime, endTime);

        List<PmsTechnicianSchedule> existingSchedules = scheduleMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianSchedule>()
                .eq(PmsTechnicianSchedule::getTechnicianId, technicianId)
                .eq(PmsTechnicianSchedule::getWorkDate, workDate)
                .ne(excludeId != null, PmsTechnicianSchedule::getId, excludeId)
                .in(PmsTechnicianSchedule::getStatus, "scheduled", "working")
        );

        for (PmsTechnicianSchedule existing : existingSchedules) {
            LocalTime existingStart = existing.getStartTime();
            LocalTime existingEnd = existing.getEndTime();

            if (startTime.isBefore(existingEnd) && endTime.isAfter(existingStart)) {
                log.info("排班冲突检测到：existingId={}, existingStart={}, existingEnd={}", 
                        existing.getId(), existingStart, existingEnd);
                return true;
            }
        }

        return false;
    }

    @Override
    public TechnicianScheduleStatsDTO getStatistics(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        log.info("获取排班统计：merchantId={}, startDate={}, endDate={}", merchantId, startDate, endDate);

        List<PmsTechnicianSchedule> schedules = scheduleMapper.selectList(
            new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PmsTechnicianSchedule>()
                .eq(PmsTechnicianSchedule::getMerchantId, merchantId)
                .ge(PmsTechnicianSchedule::getWorkDate, startDate)
                .le(PmsTechnicianSchedule::getWorkDate, endDate)
                .in(PmsTechnicianSchedule::getStatus, "scheduled", "working", "completed")
        );

        TechnicianScheduleStatsDTO stats = new TechnicianScheduleStatsDTO();
        
        Integer totalSchedules = schedules.size();
        BigDecimal totalWorkHours = schedules.stream()
                .map(PmsTechnicianSchedule::getWorkHours)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal avgWorkHours = totalSchedules > 0 
                ? totalWorkHours.divide(BigDecimal.valueOf(totalSchedules), 1, BigDecimal.ROUND_HALF_UP)
                : BigDecimal.ZERO;
        
        Set<Integer> uniqueTechnicians = schedules.stream()
                .map(PmsTechnicianSchedule::getTechnicianId)
                .collect(Collectors.toSet());
        
        long totalDays = ChronoUnit.DAYS.between(startDate, endDate) + 1;
        BigDecimal maxPossibleHours = BigDecimal.valueOf(uniqueTechnicians.size())
                .multiply(BigDecimal.valueOf(totalDays))
                .multiply(BigDecimal.valueOf(8));
        
        BigDecimal utilizationRate = maxPossibleHours.compareTo(BigDecimal.ZERO) > 0
                ? totalWorkHours.multiply(BigDecimal.valueOf(100))
                        .divide(maxPossibleHours, 1, BigDecimal.ROUND_HALF_UP)
                : BigDecimal.ZERO;
        
        stats.setTotalSchedules(totalSchedules);
        stats.setTotalWorkHours(totalWorkHours);
        stats.setAvgWorkHours(avgWorkHours);
        stats.setUtilizationRate(utilizationRate);
        
        Map<LocalDate, List<PmsTechnicianSchedule>> byDateMap = schedules.stream()
                .collect(Collectors.groupingBy(PmsTechnicianSchedule::getWorkDate));
        
        List<TechnicianScheduleByDateDTO> byDateList = byDateMap.entrySet().stream()
                .map(entry -> {
                    TechnicianScheduleByDateDTO dto = new TechnicianScheduleByDateDTO();
                    dto.setDate(entry.getKey());
                    dto.setTotalSchedules(entry.getValue().size());
                    dto.setTotalWorkHours(entry.getValue().stream()
                            .map(PmsTechnicianSchedule::getWorkHours)
                            .reduce(BigDecimal.ZERO, BigDecimal::add));
                    dto.setTechnicianCount((int) entry.getValue().stream()
                            .map(PmsTechnicianSchedule::getTechnicianId)
                            .distinct().count());
                    return dto;
                })
                .sorted(Comparator.comparing(TechnicianScheduleByDateDTO::getDate))
                .collect(Collectors.toList());
        
        stats.setByDate(byDateList.toArray(new TechnicianScheduleByDateDTO[0]));
        
        Map<Integer, List<PmsTechnicianSchedule>> byTechnicianMap = schedules.stream()
                .collect(Collectors.groupingBy(PmsTechnicianSchedule::getTechnicianId));
        
        List<TechnicianScheduleByTechnicianDTO> byTechnicianList = byTechnicianMap.entrySet().stream()
                .map(entry -> {
                    TechnicianScheduleByTechnicianDTO dto = new TechnicianScheduleByTechnicianDTO();
                    dto.setTechnicianId(entry.getKey());
                    
                    PmsTechnician technician = technicianMapper.selectById(entry.getKey());
                    dto.setTechnicianName(technician != null ? technician.getName() : "Unknown");
                    
                    dto.setTotalSchedules(entry.getValue().size());
                    dto.setTotalWorkHours(entry.getValue().stream()
                            .map(PmsTechnicianSchedule::getWorkHours)
                            .reduce(BigDecimal.ZERO, BigDecimal::add));
                    
                    dto.setAvgWorkHours(entry.getValue().size() > 0
                            ? dto.getTotalWorkHours().divide(BigDecimal.valueOf(entry.getValue().size()), 1, BigDecimal.ROUND_HALF_UP)
                            : BigDecimal.ZERO);
                    
                    BigDecimal techMaxHours = BigDecimal.valueOf(totalDays).multiply(BigDecimal.valueOf(8));
                    dto.setUtilizationRate(techMaxHours.compareTo(BigDecimal.ZERO) > 0
                            ? dto.getTotalWorkHours().multiply(BigDecimal.valueOf(100))
                                    .divide(techMaxHours, 1, BigDecimal.ROUND_HALF_UP)
                            : BigDecimal.ZERO);
                    
                    return dto;
                })
                .collect(Collectors.toList());
        
        stats.setByTechnician(byTechnicianList.toArray(new TechnicianScheduleByTechnicianDTO[0]));
        
        return stats;
    }

    private TechnicianScheduleDTO convertToDTO(PmsTechnicianSchedule schedule) {
        TechnicianScheduleDTO dto = new TechnicianScheduleDTO();
        dto.setId(schedule.getId());
        dto.setTechnicianId(schedule.getTechnicianId());
        dto.setWorkDate(schedule.getWorkDate());
        dto.setShiftType(schedule.getShiftType());
        dto.setStartTime(schedule.getStartTime() != null ? schedule.getStartTime().format(TIME_FORMATTER) : null);
        dto.setEndTime(schedule.getEndTime() != null ? schedule.getEndTime().format(TIME_FORMATTER) : null);
        dto.setWorkHours(schedule.getWorkHours());
        dto.setStatus(schedule.getStatus());
        dto.setActualClockIn(schedule.getActualClockIn());
        dto.setActualClockOut(schedule.getActualClockOut());
        dto.setNotes(schedule.getNotes());

        PmsTechnician technician = technicianMapper.selectById(schedule.getTechnicianId());
        if (technician != null) {
            dto.setTechnicianName(technician.getName());
        }

        return dto;
    }
}
