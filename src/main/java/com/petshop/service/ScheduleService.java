package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Appointment;
import com.petshop.entity.Merchant;
import com.petshop.entity.Schedule;
import com.petshop.entity.PetService;
import com.petshop.entity.TimeSlot;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.ScheduleMapper;
import com.petshop.mapper.PetServiceMapper;
import com.petshop.mapper.TimeSlotMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@org.springframework.stereotype.Service
public class ScheduleService {

    @Autowired
    private ScheduleMapper scheduleMapper;

    @Autowired
    private TimeSlotMapper timeSlotMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private PetServiceMapper serviceMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Transactional
    public Schedule createSchedule(Schedule schedule) {
        Merchant merchant = merchantMapper.selectById(schedule.getMerchantId());
        if (merchant == null) {
            throw new ResourceNotFoundException("Merchant", "id", schedule.getMerchantId());
        }

        PetService service = serviceMapper.selectById(schedule.getServiceId());
        if (service == null) {
            throw new ResourceNotFoundException("Service", "id", schedule.getServiceId());
        }

        if (!service.getMerchantId().equals(schedule.getMerchantId())) {
            throw new BadRequestException("Service does not belong to this merchant");
        }

        Schedule existingSchedule = scheduleMapper.selectByMerchantAndDate(
                schedule.getMerchantId(), schedule.getScheduleDate());
        if (existingSchedule != null) {
            throw new BadRequestException("Schedule already exists for this merchant on the specified date");
        }

        schedule.setStatus("active");
        if (schedule.getTotalSlots() == null) {
            schedule.setTotalSlots(0);
        }
        if (schedule.getAvailableSlots() == null) {
            schedule.setAvailableSlots(0);
        }

        scheduleMapper.insert(schedule);
        return schedule;
    }

    @Transactional
    public Schedule updateSchedule(Integer id, Schedule schedule) {
        Schedule existingSchedule = scheduleMapper.selectById(id);
        if (existingSchedule == null) {
            throw new ResourceNotFoundException("Schedule", "id", id);
        }

        long appointmentCount = appointmentMapper.selectCount(
                new LambdaQueryWrapper<Appointment>()
                        .eq(Appointment::getMerchantId, existingSchedule.getMerchantId())
                        .eq(Appointment::getServiceId, existingSchedule.getServiceId())
        );
        if (appointmentCount > 0) {
            throw new BadRequestException("Cannot update schedule with existing appointments");
        }

        if (schedule.getStatus() != null) {
            existingSchedule.setStatus(schedule.getStatus());
        }
        if (schedule.getScheduleDate() != null) {
            Schedule duplicateSchedule = scheduleMapper.selectByMerchantAndDate(
                    existingSchedule.getMerchantId(), schedule.getScheduleDate());
            if (duplicateSchedule != null && !duplicateSchedule.getId().equals(id)) {
                throw new BadRequestException("Schedule already exists for this merchant on the specified date");
            }
            existingSchedule.setScheduleDate(schedule.getScheduleDate());
        }

        scheduleMapper.updateById(existingSchedule);
        return existingSchedule;
    }

    @Transactional
    public void deleteSchedule(Integer id) {
        Schedule schedule = scheduleMapper.selectById(id);
        if (schedule == null) {
            throw new ResourceNotFoundException("Schedule", "id", id);
        }

        List<TimeSlot> timeSlots = timeSlotMapper.selectByScheduleId(id);
        for (TimeSlot timeSlot : timeSlots) {
            long appointmentCount = appointmentMapper.selectCount(
                    new LambdaQueryWrapper<Appointment>()
                            .isNotNull(Appointment::getTimeSlotId)
                            .eq(Appointment::getTimeSlotId, timeSlot.getId())
            );
            if (appointmentCount > 0) {
                throw new BadRequestException("Cannot delete schedule with booked appointments in time slots");
            }
        }

        for (TimeSlot timeSlot : timeSlots) {
            timeSlotMapper.deleteById(timeSlot.getId());
        }

        scheduleMapper.deleteById(id);
    }

    public Schedule getScheduleById(Integer id) {
        Schedule schedule = scheduleMapper.selectById(id);
        if (schedule == null) {
            throw new ResourceNotFoundException("Schedule", "id", id);
        }

        Merchant merchant = merchantMapper.selectById(schedule.getMerchantId());
        PetService service = serviceMapper.selectById(schedule.getServiceId());

        schedule.setMerchant(merchant);
        schedule.setService(service);
        if (merchant != null) {
            schedule.setMerchantName(merchant.getName());
        }
        if (service != null) {
            schedule.setServiceName(service.getName());
        }

        List<TimeSlot> timeSlots = timeSlotMapper.selectByScheduleId(id);
        schedule.setTimeSlots(timeSlots);

        return schedule;
    }

    public Map<String, Object> getSchedulesByMerchant(Integer merchantId, LocalDate startDate, LocalDate endDate,
                                                       int page, int size) {
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant == null) {
            throw new ResourceNotFoundException("Merchant", "id", merchantId);
        }

        Page<Schedule> pageParam = new Page<>(page, size);
        IPage<Schedule> schedulePage;

        if (startDate != null && endDate != null) {
            List<Schedule> schedules = scheduleMapper.selectByMerchantIdAndDateRange(merchantId, startDate, endDate);
            schedulePage = new Page<>(page, size);
            schedulePage.setRecords(schedules);
            schedulePage.setTotal(schedules.size());
        } else {
            schedulePage = scheduleMapper.selectPageByMerchantId(pageParam, merchantId);
        }

        for (Schedule schedule : schedulePage.getRecords()) {
            List<TimeSlot> timeSlots = timeSlotMapper.selectByScheduleId(schedule.getId());
            schedule.setTimeSlots(timeSlots);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("data", schedulePage.getRecords());
        result.put("total", schedulePage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) schedulePage.getTotal() / size));

        return result;
    }

    @Transactional
    public List<TimeSlot> createTimeSlots(Integer scheduleId, List<TimeSlot> timeSlots) {
        Schedule schedule = scheduleMapper.selectById(scheduleId);
        if (schedule == null) {
            throw new ResourceNotFoundException("Schedule", "id", scheduleId);
        }

        List<TimeSlot> existingSlots = timeSlotMapper.selectByScheduleId(scheduleId);

        for (TimeSlot newSlot : timeSlots) {
            for (TimeSlot existingSlot : existingSlots) {
                if (isTimeSlotOverlap(newSlot, existingSlot)) {
                    throw new BadRequestException("Time slot overlap detected: " + newSlot.getStartTime() + " - " + newSlot.getEndTime());
                }
            }
        }

        int totalNewSlots = 0;
        for (TimeSlot timeSlot : timeSlots) {
            timeSlot.setScheduleId(scheduleId);
            if (timeSlot.getStatus() == null) {
                timeSlot.setStatus("available");
            }
            if (timeSlot.getAvailableSlots() == null) {
                timeSlot.setAvailableSlots(timeSlot.getTotalSlots());
            }
            timeSlotMapper.insert(timeSlot);
            totalNewSlots += timeSlot.getTotalSlots();
        }

        schedule.setTotalSlots(schedule.getTotalSlots() + totalNewSlots);
        schedule.setAvailableSlots(schedule.getAvailableSlots() + totalNewSlots);
        scheduleMapper.updateById(schedule);

        return timeSlots;
    }

    private boolean isTimeSlotOverlap(TimeSlot slot1, TimeSlot slot2) {
        return slot1.getStartTime().isBefore(slot2.getEndTime()) &&
               slot1.getEndTime().isAfter(slot2.getStartTime());
    }

    @Transactional
    public List<TimeSlot> generateTimeSlots(Integer scheduleId, LocalTime startTime, LocalTime endTime,
                                             int durationMinutes, int slotsPerHour) {
        Schedule schedule = scheduleMapper.selectById(scheduleId);
        if (schedule == null) {
            throw new ResourceNotFoundException("Schedule", "id", scheduleId);
        }

        if (durationMinutes <= 0) {
            throw new BadRequestException("Duration minutes must be greater than 0");
        }
        if (slotsPerHour <= 0) {
            throw new BadRequestException("Slots per hour must be greater than 0");
        }
        if (!startTime.isBefore(endTime)) {
            throw new BadRequestException("Start time must be before end time");
        }

        List<TimeSlot> existingSlots = timeSlotMapper.selectByScheduleId(scheduleId);
        List<TimeSlot> generatedSlots = new ArrayList<>();

        LocalTime currentStart = startTime;
        while (currentStart.plusMinutes(durationMinutes).compareTo(endTime) <= 0) {
            LocalTime currentEnd = currentStart.plusMinutes(durationMinutes);

            for (TimeSlot existingSlot : existingSlots) {
                if (isTimeSlotOverlap(currentStart, currentEnd, existingSlot)) {
                    currentStart = currentEnd;
                    continue;
                }
            }

            TimeSlot timeSlot = new TimeSlot();
            timeSlot.setScheduleId(scheduleId);
            timeSlot.setStartTime(currentStart);
            timeSlot.setEndTime(currentEnd);
            timeSlot.setTotalSlots(slotsPerHour);
            timeSlot.setAvailableSlots(slotsPerHour);
            timeSlot.setStatus("available");

            generatedSlots.add(timeSlot);
            timeSlotMapper.insert(timeSlot);

            currentStart = currentEnd;
        }

        int totalNewSlots = generatedSlots.size() * slotsPerHour;
        schedule.setTotalSlots(schedule.getTotalSlots() + totalNewSlots);
        schedule.setAvailableSlots(schedule.getAvailableSlots() + totalNewSlots);
        scheduleMapper.updateById(schedule);

        return generatedSlots;
    }

    private boolean isTimeSlotOverlap(LocalTime start1, LocalTime end1, TimeSlot slot2) {
        return start1.isBefore(slot2.getEndTime()) && end1.isAfter(slot2.getStartTime());
    }

    @Transactional
    public TimeSlot updateTimeSlot(Integer timeSlotId, int totalSlots) {
        TimeSlot timeSlot = timeSlotMapper.selectById(timeSlotId);
        if (timeSlot == null) {
            throw new ResourceNotFoundException("TimeSlot", "id", timeSlotId);
        }

        if (totalSlots < 0) {
            throw new BadRequestException("Total slots cannot be negative");
        }

        int bookedSlots = timeSlot.getTotalSlots() - timeSlot.getAvailableSlots();
        if (totalSlots < bookedSlots) {
            throw new BadRequestException("Cannot reduce total slots below booked slots (" + bookedSlots + ")");
        }

        int oldTotalSlots = timeSlot.getTotalSlots();
        timeSlot.setTotalSlots(totalSlots);
        timeSlot.setAvailableSlots(totalSlots - bookedSlots);
        timeSlotMapper.updateById(timeSlot);

        Schedule schedule = scheduleMapper.selectById(timeSlot.getScheduleId());
        if (schedule != null) {
            int slotDiff = totalSlots - oldTotalSlots;
            schedule.setTotalSlots(schedule.getTotalSlots() + slotDiff);
            schedule.setAvailableSlots(schedule.getAvailableSlots() + slotDiff);
            scheduleMapper.updateById(schedule);
        }

        return timeSlot;
    }

    public TimeSlot getTimeSlotById(Integer timeSlotId) {
        TimeSlot timeSlot = timeSlotMapper.selectById(timeSlotId);
        if (timeSlot == null) {
            throw new ResourceNotFoundException("TimeSlot", "id", timeSlotId);
        }
        return timeSlot;
    }

    @Transactional
    public void deleteTimeSlot(Integer timeSlotId) {
        TimeSlot timeSlot = timeSlotMapper.selectById(timeSlotId);
        if (timeSlot == null) {
            throw new ResourceNotFoundException("TimeSlot", "id", timeSlotId);
        }

        long appointmentCount = appointmentMapper.selectCount(
                new LambdaQueryWrapper<Appointment>()
                        .isNotNull(Appointment::getTimeSlotId)
                        .eq(Appointment::getTimeSlotId, timeSlotId)
        );
        if (appointmentCount > 0) {
            throw new BadRequestException("Cannot delete time slot with existing appointments");
        }

        Schedule schedule = scheduleMapper.selectById(timeSlot.getScheduleId());
        if (schedule != null) {
            schedule.setTotalSlots(schedule.getTotalSlots() - timeSlot.getTotalSlots());
            schedule.setAvailableSlots(schedule.getAvailableSlots() - timeSlot.getAvailableSlots());
            scheduleMapper.updateById(schedule);
        }

        timeSlotMapper.deleteById(timeSlotId);
    }

    public List<TimeSlot> getAvailableTimeSlots(Integer serviceId, LocalDate date) {
        PetService service = serviceMapper.selectById(serviceId);
        if (service == null) {
            throw new ResourceNotFoundException("Service", "id", serviceId);
        }

        List<Schedule> schedules = scheduleMapper.selectAvailableByServiceId(serviceId, date);
        List<TimeSlot> availableTimeSlots = new ArrayList<>();

        for (Schedule schedule : schedules) {
            if (!date.equals(schedule.getScheduleDate())) {
                continue;
            }
            List<TimeSlot> timeSlots = timeSlotMapper.selectAvailableSlots(schedule.getId());
            for (TimeSlot timeSlot : timeSlots) {
                timeSlot.setSchedule(schedule);
                availableTimeSlots.add(timeSlot);
            }
        }

        return availableTimeSlots;
    }

    @Transactional
    public List<Schedule> batchCreateSchedules(Integer merchantId, Integer serviceId, List<LocalDate> dates,
                                                LocalTime startTime, LocalTime endTime, int durationMinutes,
                                                int slotsPerHour) {
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant == null) {
            throw new ResourceNotFoundException("Merchant", "id", merchantId);
        }

        PetService service = serviceMapper.selectById(serviceId);
        if (service == null) {
            throw new ResourceNotFoundException("Service", "id", serviceId);
        }

        if (!service.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("Service does not belong to this merchant");
        }

        List<Schedule> createdSchedules = new ArrayList<>();

        for (LocalDate date : dates) {
            Schedule existingSchedule = scheduleMapper.selectByMerchantAndDate(merchantId, date);
            if (existingSchedule != null) {
                continue;
            }

            Schedule schedule = new Schedule();
            schedule.setMerchantId(merchantId);
            schedule.setServiceId(serviceId);
            schedule.setScheduleDate(date);
            schedule.setStatus("active");
            schedule.setTotalSlots(0);
            schedule.setAvailableSlots(0);

            scheduleMapper.insert(schedule);

            generateTimeSlots(schedule.getId(), startTime, endTime, durationMinutes, slotsPerHour);

            Schedule createdSchedule = getScheduleById(schedule.getId());
            createdSchedules.add(createdSchedule);
        }

        return createdSchedules;
    }

    public List<Schedule> getSchedulesByServiceId(Integer serviceId, LocalDate startDate) {
        return scheduleMapper.selectAvailableByServiceId(serviceId, startDate);
    }

    public Schedule findByMerchantAndDate(Integer merchantId, LocalDate date) {
        return scheduleMapper.selectByMerchantAndDate(merchantId, date);
    }
}
