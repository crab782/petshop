package com.petshop.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.OperatingRoomSchedule;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

public interface OperatingRoomScheduleService extends IService<OperatingRoomSchedule> {

    OperatingRoomSchedule scheduleSurgery(Integer medicalRecordId, String roomNumber, LocalDate scheduledDate, 
                                          LocalTime startTime, LocalTime endTime, Integer surgeonId, String notes);

    OperatingRoomSchedule cancelSurgery(Integer scheduleId, String reason);

    OperatingRoomSchedule completeSurgery(Integer scheduleId);

    OperatingRoomSchedule findById(Integer id);

    List<OperatingRoomSchedule> findByDate(LocalDate date);

    List<OperatingRoomSchedule> findByRoomNumber(String roomNumber);

    List<OperatingRoomSchedule> findByRoomNumberAndDate(String roomNumber, LocalDate date);

    IPage<OperatingRoomSchedule> findByDate(LocalDate date, int page, int size);

    IPage<OperatingRoomSchedule> findByStatus(String status, int page, int size);

    IPage<OperatingRoomSchedule> findAll(int page, int size);

    OperatingRoomSchedule updateSchedule(OperatingRoomSchedule schedule);

    boolean deleteSchedule(Integer id);

    boolean isRoomAvailable(String roomNumber, LocalDate date, LocalTime startTime, LocalTime endTime);

    Map<String, Object> checkRoomAvailability(String roomNumber, LocalDate date);

    Map<String, Object> checkConflict(String roomNumber, LocalDate date, LocalTime startTime, LocalTime endTime);

    boolean hasConflict(Integer scheduleId, String roomNumber, LocalDate date, LocalTime startTime, LocalTime endTime);

    Map<String, Object> getScheduleDetail(Integer scheduleId);

    Map<String, Object> getScheduleStats();

    List<OperatingRoomSchedule> findBySurgeonId(Integer surgeonId);

    List<OperatingRoomSchedule> findBySurgeonIdAndDate(Integer surgeonId, LocalDate date);

    IPage<OperatingRoomSchedule> searchSchedules(String keyword, String status, LocalDate startDate, LocalDate endDate, int page, int size);
}
