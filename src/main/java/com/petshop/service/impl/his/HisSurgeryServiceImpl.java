package com.petshop.service.impl.his;

import com.petshop.entity.his.HisDisinfectionRecord;
import com.petshop.entity.his.HisSurgeryAppointment;
import com.petshop.entity.his.HisSurgeryInstrument;
import com.petshop.entity.his.HisSurgeryRecord;
import com.petshop.entity.his.HisSurgeryRoom;
import com.petshop.mapper.his.HisDisinfectionRecordMapper;
import com.petshop.mapper.his.HisSurgeryAppointmentMapper;
import com.petshop.mapper.his.HisSurgeryInstrumentMapper;
import com.petshop.mapper.his.HisSurgeryRecordMapper;
import com.petshop.mapper.his.HisSurgeryRoomMapper;
import com.petshop.service.impl.his.HisSurgeryServiceImpl;


import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisSurgeryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class HisSurgeryServiceImpl implements HisSurgeryService {

    @Autowired
    private HisSurgeryRoomMapper hisSurgeryRoomMapper;

    @Autowired
    private HisSurgeryAppointmentMapper hisSurgeryAppointmentMapper;

    @Autowired
    private HisSurgeryRecordMapper hisSurgeryRecordMapper;

    @Autowired
    private HisSurgeryInstrumentMapper hisSurgeryInstrumentMapper;

    @Autowired
    private HisDisinfectionRecordMapper hisDisinfectionRecordMapper;

    @Override
    public ApiResponse<Page<HisSurgeryRoom>> getSurgeryRooms(Long merchantId, String status, String roomType, Integer page, Integer size) {
        Page<HisSurgeryRoom> roomPage = new Page<>(page, size);
        LambdaQueryWrapper<HisSurgeryRoom> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(HisSurgeryRoom::getMerchantId, merchantId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisSurgeryRoom::getStatus, status);
        }
        if (roomType != null && !roomType.isEmpty()) {
            wrapper.eq(HisSurgeryRoom::getRoomType, roomType);
        }
        
        wrapper.orderByAsc(HisSurgeryRoom::getRoomNumber);
        Page<HisSurgeryRoom> result = hisSurgeryRoomMapper.selectPage(roomPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryRoom> getSurgeryRoomById(Long id) {
        HisSurgeryRoom room = hisSurgeryRoomMapper.selectById(id);
        if (room == null) {
            return ApiResponse.error("手术室不存在");
        }
        return ApiResponse.success(room);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> createSurgeryRoom(HisSurgeryRoom surgeryRoom) {
        surgeryRoom.setId(null);
        surgeryRoom.setCreatedAt(LocalDateTime.now());
        surgeryRoom.setUpdatedAt(LocalDateTime.now());
        hisSurgeryRoomMapper.insert(surgeryRoom);
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> updateSurgeryRoom(HisSurgeryRoom surgeryRoom) {
        surgeryRoom.setUpdatedAt(LocalDateTime.now());
        hisSurgeryRoomMapper.updateById(surgeryRoom);
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> deleteSurgeryRoom(Long id) {
        hisSurgeryRoomMapper.deleteById(id);
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryAppointment> createSurgeryAppointment(HisSurgeryAppointment appointment) {
        appointment.setId(null);
        appointment.setAppointmentNo(generateAppointmentNo());
        appointment.setStatus("pending");
        appointment.setCreatedAt(LocalDateTime.now());
        hisSurgeryAppointmentMapper.insert(appointment);
        return ApiResponse.success(appointment);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryAppointment> updateSurgeryAppointment(HisSurgeryAppointment appointment) {
        appointment.setUpdatedAt(LocalDateTime.now());
        hisSurgeryAppointmentMapper.updateById(appointment);
        return ApiResponse.success(appointment);
    }

    @Override
    public ApiResponse<Page<HisSurgeryAppointment>> getSurgeryAppointments(Long merchantId, String status, Integer page, Integer size) {
        Page<HisSurgeryAppointment> appointmentPage = new Page<>(page, size);
        LambdaQueryWrapper<HisSurgeryAppointment> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(HisSurgeryAppointment::getMerchantId, merchantId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisSurgeryAppointment::getStatus, status);
        }
        
        wrapper.orderByDesc(HisSurgeryAppointment::getCreatedAt);
        Page<HisSurgeryAppointment> result = hisSurgeryAppointmentMapper.selectPage(appointmentPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryAppointment> getSurgeryAppointmentById(Long id) {
        HisSurgeryAppointment appointment = hisSurgeryAppointmentMapper.selectById(id);
        if (appointment == null) {
            return ApiResponse.error("手术预约不存在");
        }
        return ApiResponse.success(appointment);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> confirmSurgeryAppointment(Long id, Long userId) {
        HisSurgeryAppointment appointment = hisSurgeryAppointmentMapper.selectById(id);
        if (appointment == null) {
            return ApiResponse.error("手术预约不存在");
        }
        if (!"pending".equals(appointment.getStatus())) {
            return ApiResponse.error("手术预约状态不正确");
        }
        
        appointment.setStatus("confirmed");
        appointment.setConfirmedBy(userId);
        appointment.setConfirmTime(LocalDateTime.now());
        hisSurgeryAppointmentMapper.updateById(appointment);
        
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> cancelSurgeryAppointment(Long id, String reason, Long userId) {
        HisSurgeryAppointment appointment = hisSurgeryAppointmentMapper.selectById(id);
        if (appointment == null) {
            return ApiResponse.error("手术预约不存在");
        }
        if ("completed".equals(appointment.getStatus())) {
            return ApiResponse.error("已完成的手术不能取消");
        }
        
        appointment.setStatus("cancelled");
        appointment.setCancelReason(reason);
        appointment.setCancelledBy(userId);
        appointment.setCancelTime(LocalDateTime.now());
        hisSurgeryAppointmentMapper.updateById(appointment);
        
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryRecord> createSurgeryRecord(HisSurgeryRecord record) {
        record.setId(null);
        record.setRecordNo(generateRecordNo());
        record.setCreatedAt(LocalDateTime.now());
        hisSurgeryRecordMapper.insert(record);
        return ApiResponse.success(record);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryRecord> updateSurgeryRecord(HisSurgeryRecord record) {
        record.setUpdatedAt(LocalDateTime.now());
        hisSurgeryRecordMapper.updateById(record);
        return ApiResponse.success(record);
    }

    @Override
    public ApiResponse<Page<HisSurgeryRecord>> getSurgeryRecords(Long merchantId, Integer page, Integer size) {
        Page<HisSurgeryRecord> recordPage = new Page<>(page, size);
        LambdaQueryWrapper<HisSurgeryRecord> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(HisSurgeryRecord::getMerchantId, merchantId);
        wrapper.orderByDesc(HisSurgeryRecord::getCreatedAt);
        
        Page<HisSurgeryRecord> result = hisSurgeryRecordMapper.selectPage(recordPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryRecord> getSurgeryRecordById(Long id) {
        HisSurgeryRecord record = hisSurgeryRecordMapper.selectById(id);
        if (record == null) {
            return ApiResponse.error("手术记录不存在");
        }
        return ApiResponse.success(record);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> reviewSurgeryRecord(Long id, String status, Long reviewerId) {
        HisSurgeryRecord record = hisSurgeryRecordMapper.selectById(id);
        if (record == null) {
            return ApiResponse.error("手术记录不存在");
        }
        
        record.setReviewStatus(status);
        record.setReviewerId(reviewerId);
        record.setReviewTime(LocalDateTime.now());
        hisSurgeryRecordMapper.updateById(record);
        
        return ApiResponse.success();
    }

    @Override
    public ApiResponse<Page<HisSurgeryInstrument>> getSurgeryInstruments(Long merchantId, String category, String status, Integer page, Integer size) {
        Page<HisSurgeryInstrument> instrumentPage = new Page<>(page, size);
        LambdaQueryWrapper<HisSurgeryInstrument> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(HisSurgeryInstrument::getMerchantId, merchantId);
        if (category != null && !category.isEmpty()) {
            wrapper.eq(HisSurgeryInstrument::getCategory, category);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(HisSurgeryInstrument::getStatus, status);
        }
        
        wrapper.orderByAsc(HisSurgeryInstrument::getInstrumentName);
        Page<HisSurgeryInstrument> result = hisSurgeryInstrumentMapper.selectPage(instrumentPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryInstrument> getSurgeryInstrumentById(Long id) {
        HisSurgeryInstrument instrument = hisSurgeryInstrumentMapper.selectById(id);
        if (instrument == null) {
            return ApiResponse.error("手术器械不存在");
        }
        return ApiResponse.success(instrument);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> createSurgeryInstrument(HisSurgeryInstrument instrument) {
        instrument.setId(null);
        instrument.setCreatedAt(LocalDateTime.now());
        instrument.setUpdatedAt(LocalDateTime.now());
        hisSurgeryInstrumentMapper.insert(instrument);
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> updateSurgeryInstrument(HisSurgeryInstrument instrument) {
        instrument.setUpdatedAt(LocalDateTime.now());
        hisSurgeryInstrumentMapper.updateById(instrument);
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> deleteSurgeryInstrument(Long id) {
        hisSurgeryInstrumentMapper.deleteById(id);
        return ApiResponse.success();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> createDisinfectionRecord(HisDisinfectionRecord record) {
        record.setId(null);
        record.setRecordNo(generateDisinfectionNo());
        record.setCreatedAt(LocalDateTime.now());
        hisDisinfectionRecordMapper.insert(record);
        return ApiResponse.success();
    }

    @Override
    public ApiResponse<Page<HisDisinfectionRecord>> getDisinfectionRecords(Long merchantId, String objectType, Integer page, Integer size) {
        Page<HisDisinfectionRecord> recordPage = new Page<>(page, size);
        LambdaQueryWrapper<HisDisinfectionRecord> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(HisDisinfectionRecord::getMerchantId, merchantId);
        if (objectType != null && !objectType.isEmpty()) {
            wrapper.eq(HisDisinfectionRecord::getObjectType, objectType);
        }
        
        wrapper.orderByDesc(HisDisinfectionRecord::getCreatedAt);
        Page<HisDisinfectionRecord> result = hisDisinfectionRecordMapper.selectPage(recordPage, wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getSurgeryStats(Long merchantId, String startDate, String endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        LambdaQueryWrapper<HisSurgeryRoom> roomWrapper = new LambdaQueryWrapper<>();
        roomWrapper.eq(HisSurgeryRoom::getMerchantId, merchantId);
        Long totalRooms = hisSurgeryRoomMapper.selectCount(roomWrapper);
        stats.put("totalRooms", totalRooms);
        
        LambdaQueryWrapper<HisSurgeryAppointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(HisSurgeryAppointment::getMerchantId, merchantId);
        if (startDate != null && endDate != null) {
            appointmentWrapper.ge(HisSurgeryAppointment::getCreatedAt, startDate)
                    .le(HisSurgeryAppointment::getCreatedAt, endDate);
        }
        Long totalAppointments = hisSurgeryAppointmentMapper.selectCount(appointmentWrapper);
        stats.put("totalAppointments", totalAppointments);
        
        LambdaQueryWrapper<HisSurgeryAppointment> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(HisSurgeryAppointment::getMerchantId, merchantId)
                .eq(HisSurgeryAppointment::getStatus, "completed");
        if (startDate != null && endDate != null) {
            completedWrapper.ge(HisSurgeryAppointment::getCreatedAt, startDate)
                    .le(HisSurgeryAppointment::getCreatedAt, endDate);
        }
        Long completedAppointments = hisSurgeryAppointmentMapper.selectCount(completedWrapper);
        stats.put("completedAppointments", completedAppointments);
        
        LambdaQueryWrapper<HisSurgeryRecord> recordWrapper = new LambdaQueryWrapper<>();
        recordWrapper.eq(HisSurgeryRecord::getMerchantId, merchantId);
        if (startDate != null && endDate != null) {
            recordWrapper.ge(HisSurgeryRecord::getCreatedAt, startDate)
                    .le(HisSurgeryRecord::getCreatedAt, endDate);
        }
        Long totalRecords = hisSurgeryRecordMapper.selectCount(recordWrapper);
        stats.put("totalRecords", totalRecords);
        
        return ApiResponse.success(stats);
    }

    private String generateAppointmentNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "SA" + timestamp + random;
    }

    private String generateRecordNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "SR" + timestamp + random;
    }

    private String generateDisinfectionNo() {
        String timestamp = String.valueOf(System.currentTimeMillis());
        String random = String.valueOf((int)((Math.random() * 9000) + 1000));
        return "SD" + timestamp + random;
    }
}
