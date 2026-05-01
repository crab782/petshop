package com.petshop.service.impl.his;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.his.*;
import com.petshop.service.his.HisSurgeryService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * HIS 手术室管理 Service 实现类
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class HisSurgeryServiceImpl implements HisSurgeryService {

    private final HisSurgeryRoomMapper surgeryRoomMapper;
    private final HisSurgeryAppointmentMapper appointmentMapper;
    private final HisSurgeryRecordMapper recordMapper;
    private final HisSurgeryInstrumentMapper instrumentMapper;
    private final HisDisinfectionRecordMapper disinfectionRecordMapper;

    @Override
    public ApiResponse<Page<HisSurgeryRoom>> getSurgeryRooms(Long merchantId, String status, String roomType, Integer page, Integer size) {
        LambdaQueryWrapper<HisSurgeryRoom> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisSurgeryRoom::getMerchantId, merchantId)
                .eq(StringUtils.hasText(status), HisSurgeryRoom::getStatus, status)
                .eq(StringUtils.hasText(roomType), HisSurgeryRoom::getRoomType, roomType)
                .orderByDesc(HisSurgeryRoom::getCreatedAt);
        
        Page<HisSurgeryRoom> result = surgeryRoomMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryRoom> getSurgeryRoomById(Long id) {
        HisSurgeryRoom room = surgeryRoomMapper.selectById(id);
        if (room == null) {
            return ApiResponse.error("手术室不存在");
        }
        return ApiResponse.success(room);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> createSurgeryRoom(HisSurgeryRoom surgeryRoom) {
        // 验证手术室编号是否重复
        LambdaQueryWrapper<HisSurgeryRoom> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisSurgeryRoom::getMerchantId, surgeryRoom.getMerchantId())
                .eq(HisSurgeryRoom::getRoomNumber, surgeryRoom.getRoomNumber());
        
        Long count = surgeryRoomMapper.selectCount(wrapper);
        if (count > 0) {
            return ApiResponse.error("手术室编号已存在");
        }
        
        surgeryRoom.setStatus("available");
        surgeryRoomMapper.insert(surgeryRoom);
        return ApiResponse.success("创建成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> updateSurgeryRoom(HisSurgeryRoom surgeryRoom) {
        HisSurgeryRoom existing = surgeryRoomMapper.selectById(surgeryRoom.getId());
        if (existing == null) {
            return ApiResponse.error("手术室不存在");
        }
        
        surgeryRoomMapper.updateById(surgeryRoom);
        return ApiResponse.success("更新成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> deleteSurgeryRoom(Long id) {
        HisSurgeryRoom room = surgeryRoomMapper.selectById(id);
        if (room == null) {
            return ApiResponse.error("手术室不存在");
        }
        
        // 检查是否有进行中的手术
        if ("occupied".equals(room.getStatus())) {
            return ApiResponse.error("手术室使用中，无法删除");
        }
        
        surgeryRoomMapper.deleteById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryAppointment> createSurgeryAppointment(HisSurgeryAppointment appointment) {
        // 验证手术室是否存在且可用
        HisSurgeryRoom room = surgeryRoomMapper.selectById(appointment.getSurgeryRoomId());
        if (room == null) {
            throw new BusinessException("手术室不存在");
        }
        
        if (!"available".equals(room.getStatus())) {
            throw new BusinessException("手术室当前不可用");
        }
        
        // 检查预约时间是否冲突
        LambdaQueryWrapper<HisSurgeryAppointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisSurgeryAppointment::getSurgeryRoomId, appointment.getSurgeryRoomId())
                .eq(HisSurgeryAppointment::getStatus, "confirmed")
                .between(HisSurgeryAppointment::getAppointmentTime, 
                    appointment.getAppointmentTime(), 
                    appointment.getAppointmentTime().plusHours(2));
        
        Long count = appointmentMapper.selectCount(wrapper);
        if (count > 0) {
            throw new BusinessException("该时间段手术室已被预约");
        }
        
        appointment.setStatus("pending");
        appointmentMapper.insert(appointment);
        
        return ApiResponse.success(appointment);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryAppointment> updateSurgeryAppointment(HisSurgeryAppointment appointment) {
        HisSurgeryAppointment existing = appointmentMapper.selectById(appointment.getId());
        if (existing == null) {
            return ApiResponse.error("手术预约不存在");
        }
        
        appointmentMapper.updateById(appointment);
        return ApiResponse.success(appointment);
    }

    @Override
    public ApiResponse<Page<HisSurgeryAppointment>> getSurgeryAppointments(Long merchantId, String status, Integer page, Integer size) {
        LambdaQueryWrapper<HisSurgeryAppointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisSurgeryAppointment::getMerchantId, merchantId)
                .eq(StringUtils.hasText(status), HisSurgeryAppointment::getStatus, status)
                .orderByDesc(HisSurgeryAppointment::getCreatedAt);
        
        Page<HisSurgeryAppointment> result = appointmentMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryAppointment> getSurgeryAppointmentById(Long id) {
        HisSurgeryAppointment appointment = appointmentMapper.selectById(id);
        if (appointment == null) {
            return ApiResponse.error("手术预约不存在");
        }
        return ApiResponse.success(appointment);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> confirmSurgeryAppointment(Long id, Long userId) {
        HisSurgeryAppointment appointment = appointmentMapper.selectById(id);
        if (appointment == null) {
            return ApiResponse.error("手术预约不存在");
        }
        
        if (!"pending".equals(appointment.getStatus())) {
            return ApiResponse.error("只有待确认的预约才能确认");
        }
        
        appointment.setStatus("confirmed");
        appointment.setUpdatedAt(LocalDateTime.now());
        appointmentMapper.updateById(appointment);
        
        // 更新手术室状态
        HisSurgeryRoom room = surgeryRoomMapper.selectById(appointment.getSurgeryRoomId());
        if (room != null) {
            room.setStatus("occupied");
            room.setCurrentAppointmentId(appointment.getId());
            surgeryRoomMapper.updateById(room);
        }
        
        return ApiResponse.success("确认成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> cancelSurgeryAppointment(Long id, String reason, Long userId) {
        HisSurgeryAppointment appointment = appointmentMapper.selectById(id);
        if (appointment == null) {
            return ApiResponse.error("手术预约不存在");
        }
        
        if ("completed".equals(appointment.getStatus())) {
            return ApiResponse.error("已完成的手术不能取消");
        }
        
        appointment.setStatus("cancelled");
        appointment.setCancelReason(reason);
        appointment.setUpdatedAt(LocalDateTime.now());
        appointmentMapper.updateById(appointment);
        
        // 释放手术室
        HisSurgeryRoom room = surgeryRoomMapper.selectById(appointment.getSurgeryRoomId());
        if (room != null && "occupied".equals(room.getStatus())) {
            room.setStatus("available");
            room.setCurrentAppointmentId(null);
            surgeryRoomMapper.updateById(room);
        }
        
        return ApiResponse.success("取消成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryRecord> createSurgeryRecord(HisSurgeryRecord record) {
        record.setReviewStatus("pending");
        recordMapper.insert(record);
        
        // 更新手术预约状态为已完成
        HisSurgeryAppointment appointment = appointmentMapper.selectById(record.getAppointmentId());
        if (appointment != null) {
            appointment.setStatus("completed");
            appointmentMapper.updateById(appointment);
        }
        
        // 释放手术室
        HisSurgeryRoom room = surgeryRoomMapper.selectById(record.getSurgeryRoomId());
        if (room != null) {
            room.setStatus("available");
            room.setCurrentAppointmentId(null);
            room.setLastDisinfectionTime(LocalDateTime.now());
            surgeryRoomMapper.updateById(room);
        }
        
        return ApiResponse.success(record);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisSurgeryRecord> updateSurgeryRecord(HisSurgeryRecord record) {
        HisSurgeryRecord existing = recordMapper.selectById(record.getId());
        if (existing == null) {
            return ApiResponse.error("手术记录不存在");
        }
        
        recordMapper.updateById(record);
        return ApiResponse.success(record);
    }

    @Override
    public ApiResponse<Page<HisSurgeryRecord>> getSurgeryRecords(Long merchantId, Integer page, Integer size) {
        LambdaQueryWrapper<HisSurgeryRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisSurgeryRecord::getMerchantId, merchantId)
                .orderByDesc(HisSurgeryRecord::getCreatedAt);
        
        Page<HisSurgeryRecord> result = recordMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryRecord> getSurgeryRecordById(Long id) {
        HisSurgeryRecord record = recordMapper.selectById(id);
        if (record == null) {
            return ApiResponse.error("手术记录不存在");
        }
        return ApiResponse.success(record);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> reviewSurgeryRecord(Long id, String status, Long reviewerId) {
        HisSurgeryRecord record = recordMapper.selectById(id);
        if (record == null) {
            return ApiResponse.error("手术记录不存在");
        }
        
        record.setReviewStatus(status);
        record.setReviewedBy(reviewerId);
        record.setReviewedTime(LocalDateTime.now());
        recordMapper.updateById(record);
        
        return ApiResponse.success("审核成功");
    }

    @Override
    public ApiResponse<Page<HisSurgeryInstrument>> getSurgeryInstruments(Long merchantId, String category, String status, Integer page, Integer size) {
        LambdaQueryWrapper<HisSurgeryInstrument> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisSurgeryInstrument::getMerchantId, merchantId)
                .eq(StringUtils.hasText(category), HisSurgeryInstrument::getInstrumentCategory, category)
                .eq(StringUtils.hasText(status), HisSurgeryInstrument::getStatus, status)
                .orderByDesc(HisSurgeryInstrument::getCreatedAt);
        
        Page<HisSurgeryInstrument> result = instrumentMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<HisSurgeryInstrument> getSurgeryInstrumentById(Long id) {
        HisSurgeryInstrument instrument = instrumentMapper.selectById(id);
        if (instrument == null) {
            return ApiResponse.error("手术器械不存在");
        }
        return ApiResponse.success(instrument);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> createSurgeryInstrument(HisSurgeryInstrument instrument) {
        instrumentMapper.insert(instrument);
        return ApiResponse.success("创建成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> updateSurgeryInstrument(HisSurgeryInstrument instrument) {
        HisSurgeryInstrument existing = instrumentMapper.selectById(instrument.getId());
        if (existing == null) {
            return ApiResponse.error("手术器械不存在");
        }
        
        instrumentMapper.updateById(instrument);
        return ApiResponse.success("更新成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Void> deleteSurgeryInstrument(Long id) {
        instrumentMapper.deleteById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<HisDisinfectionRecord> createDisinfectionRecord(HisDisinfectionRecord record) {
        disinfectionRecordMapper.insert(record);
        
        // 更新手术室或器械的消毒时间
        if ("room".equals(record.getObjectType())) {
            HisSurgeryRoom room = surgeryRoomMapper.selectById(record.getObjectId());
            if (room != null) {
                room.setLastDisinfectionTime(record.getEndTime());
                room.setNextDisinfectionTime(record.getNextDisinfectionTime());
                surgeryRoomMapper.updateById(room);
            }
        } else if ("instrument".equals(record.getObjectType())) {
            HisSurgeryInstrument instrument = instrumentMapper.selectById(record.getObjectId());
            if (instrument != null) {
                instrument.setLastDisinfectionTime(record.getEndTime());
                instrument.setNextDisinfectionTime(record.getNextDisinfectionTime());
                instrumentMapper.updateById(instrument);
            }
        }
        
        return ApiResponse.success(record);
    }

    @Override
    public ApiResponse<Page<HisDisinfectionRecord>> getDisinfectionRecords(Long merchantId, String objectType, Integer page, Integer size) {
        LambdaQueryWrapper<HisDisinfectionRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(HisDisinfectionRecord::getMerchantId, merchantId)
                .eq(StringUtils.hasText(objectType), HisDisinfectionRecord::getObjectType, objectType)
                .orderByDesc(HisDisinfectionRecord::getCreatedAt);
        
        Page<HisDisinfectionRecord> result = disinfectionRecordMapper.selectPage(new Page<>(page, size), wrapper);
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getSurgeryStats(Long merchantId, String startDate, String endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        // 手术室总数
        LambdaQueryWrapper<HisSurgeryRoom> roomWrapper = new LambdaQueryWrapper<>();
        roomWrapper.eq(HisSurgeryRoom::getMerchantId, merchantId);
        long totalRooms = surgeryRoomMapper.selectCount(roomWrapper);
        stats.put("totalRooms", totalRooms);
        
        // 可用手术室数量
        roomWrapper.eq(HisSurgeryRoom::getStatus, "available");
        long availableRooms = surgeryRoomMapper.selectCount(roomWrapper);
        stats.put("availableRooms", availableRooms);
        
        // 手术预约统计
        LambdaQueryWrapper<HisSurgeryAppointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(HisSurgeryAppointment::getMerchantId, merchantId);
        
        if (StringUtils.hasText(startDate) && StringUtils.hasText(endDate)) {
            LocalDateTime start = LocalDateTime.parse(startDate);
            LocalDateTime end = LocalDateTime.parse(endDate);
            appointmentWrapper.between(HisSurgeryAppointment::getCreatedAt, start, end);
        }
        
        long totalAppointments = appointmentMapper.selectCount(appointmentWrapper);
        stats.put("totalAppointments", totalAppointments);
        
        // 按状态统计
        appointmentWrapper.eq(HisSurgeryAppointment::getStatus, "pending");
        stats.put("pendingAppointments", appointmentMapper.selectCount(appointmentWrapper));
        
        appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(HisSurgeryAppointment::getMerchantId, merchantId);
        appointmentWrapper.eq(HisSurgeryAppointment::getStatus, "confirmed");
        stats.put("confirmedAppointments", appointmentMapper.selectCount(appointmentWrapper));
        
        appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(HisSurgeryAppointment::getMerchantId, merchantId);
        appointmentWrapper.eq(HisSurgeryAppointment::getStatus, "completed");
        stats.put("completedAppointments", appointmentMapper.selectCount(appointmentWrapper));
        
        return ApiResponse.success(stats);
    }
}
