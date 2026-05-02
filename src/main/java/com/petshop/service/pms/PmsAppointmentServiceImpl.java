package com.petshop.service.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.pms.*;
import com.petshop.entity.pms.PmsAppointment;
import com.petshop.entity.pms.PmsAppointmentQueue;
import com.petshop.entity.pms.PmsAppointmentReminder;
import com.petshop.entity.pms.PmsAppointmentException;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsAppointmentMapper;
import com.petshop.mapper.pms.PmsAppointmentQueueMapper;
import com.petshop.mapper.pms.PmsAppointmentReminderMapper;
import com.petshop.mapper.pms.PmsAppointmentExceptionMapper;
import com.petshop.orderhub.entity.OrderUnified;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsAppointmentServiceImpl implements PmsAppointmentService {

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

    @Autowired
    private PmsAppointmentQueueMapper queueMapper;

    @Autowired
    private PmsAppointmentReminderMapper reminderMapper;

    @Autowired
    private PmsAppointmentExceptionMapper exceptionMapper;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HHmm");

    @Override
    public List<PmsAppointment> getAppointmentList(Integer merchantId, AppointmentListQuery query) {
        LambdaQueryWrapper<PmsAppointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointment::getMerchantId, merchantId);

        if (query.getStatus() != null && !query.getStatus().isEmpty()) {
            wrapper.eq(PmsAppointment::getStatus, query.getStatus());
        }
        if (query.getSource() != null && !query.getSource().isEmpty()) {
            wrapper.eq(PmsAppointment::getSource, query.getSource());
        }
        if (query.getTechnicianId() != null) {
            wrapper.eq(PmsAppointment::getTechnicianId, query.getTechnicianId());
        }
        if (query.getServiceItemId() != null) {
            wrapper.eq(PmsAppointment::getServiceItemId, query.getServiceItemId());
        }
        if (query.getUserId() != null) {
            wrapper.eq(PmsAppointment::getUserId, query.getUserId());
        }
        if (query.getStartDate() != null) {
            wrapper.ge(PmsAppointment::getAppointmentDate, query.getStartDate());
        }
        if (query.getEndDate() != null) {
            wrapper.le(PmsAppointment::getAppointmentDate, query.getEndDate());
        }
        if (query.getKeyword() != null && !query.getKeyword().isEmpty()) {
            wrapper.and(w -> w.like(PmsAppointment::getAppointmentNo, query.getKeyword())
                    .or().like(PmsAppointment::getNotes, query.getKeyword()));
        }

        wrapper.orderByAsc(PmsAppointment::getAppointmentDate)
                .orderByAsc(PmsAppointment::getAppointmentTime);

        return appointmentMapper.selectList(wrapper);
    }

    @Override
    public PmsAppointment getAppointmentById(Integer merchantId, Integer id) {
        PmsAppointment appointment = appointmentMapper.selectById(id);
        if (appointment == null || !appointment.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("预约不存在或无权访问");
        }
        return appointment;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointment createAppointment(Integer merchantId, AppointmentCreateRequest request) {
        String appointmentNo = generateAppointmentNo(merchantId);

        PmsAppointment appointment = new PmsAppointment();
        appointment.setMerchantId(merchantId);
        appointment.setUserId(request.getUserId());
        appointment.setPetId(request.getPetId());
        appointment.setServiceItemId(request.getServiceItemId());
        appointment.setTechnicianId(request.getTechnicianId());
        appointment.setAppointmentNo(appointmentNo);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setDuration(request.getDuration());
        appointment.setStatus("pending");
        appointment.setSource(request.getSource());
        appointment.setChannel(request.getChannel());
        appointment.setTotalAmount(request.getTotalAmount());
        appointment.setDepositAmount(request.getDepositAmount());
        appointment.setPaidAmount(BigDecimal.ZERO);
        appointment.setNotes(request.getNotes());
        appointment.setUserRequirements(request.getUserRequirements());

        if (request.getTechnicianId() != null) {
            boolean hasConflict = checkConflict(merchantId, request.getTechnicianId(),
                    request.getAppointmentDate(), request.getAppointmentTime(), null);
            if (hasConflict) {
                throw new BadRequestException("该技师在此时间段已有其他预约");
            }
        }

        appointmentMapper.insert(appointment);

        PmsAppointmentQueue queue = new PmsAppointmentQueue();
        queue.setMerchantId(merchantId);
        queue.setAppointmentId(appointment.getId());
        queue.setQueueNumber("Q" + appointmentNo);
        queue.setExpectedTime(LocalDateTime.of(request.getAppointmentDate(), request.getAppointmentTime()));
        queue.setStatus("waiting");
        queueMapper.insert(queue);

        return appointment;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointment updateAppointment(Integer merchantId, Integer id, AppointmentUpdateRequest request) {
        PmsAppointment appointment = getAppointmentById(merchantId, id);

        if (!"pending".equals(appointment.getStatus())) {
            throw new BadRequestException("只能修改待处理的预约");
        }

        if (request.getPetId() != null) {
            appointment.setPetId(request.getPetId());
        }
        if (request.getTechnicianId() != null) {
            if (!request.getTechnicianId().equals(appointment.getTechnicianId())) {
                boolean hasConflict = checkConflict(merchantId, request.getTechnicianId(),
                        appointment.getAppointmentDate(), appointment.getAppointmentTime(), id);
                if (hasConflict) {
                    throw new BadRequestException("该技师在此时间段已有其他预约");
                }
            }
            appointment.setTechnicianId(request.getTechnicianId());
        }
        if (request.getAppointmentDate() != null) {
            appointment.setAppointmentDate(request.getAppointmentDate());
        }
        if (request.getAppointmentTime() != null) {
            appointment.setAppointmentTime(request.getAppointmentTime());
        }
        if (request.getDuration() != null) {
            appointment.setDuration(request.getDuration());
        }
        if (request.getTotalAmount() != null) {
            appointment.setTotalAmount(request.getTotalAmount());
        }
        if (request.getPaidAmount() != null) {
            appointment.setPaidAmount(request.getPaidAmount());
        }
        if (request.getNotes() != null) {
            appointment.setNotes(request.getNotes());
        }
        if (request.getUserRequirements() != null) {
            appointment.setUserRequirements(request.getUserRequirements());
        }
        if (request.getInternalNotes() != null) {
            appointment.setInternalNotes(request.getInternalNotes());
        }

        appointmentMapper.updateById(appointment);
        return appointment;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void cancelAppointment(Integer merchantId, Integer id, String reason) {
        PmsAppointment appointment = getAppointmentById(merchantId, id);

        if ("completed".equals(appointment.getStatus()) || "cancelled".equals(appointment.getStatus())) {
            throw new BadRequestException("已完成或已取消的预约不能再次取消");
        }

        appointment.setStatus("cancelled");
        appointment.setCancelReason(reason);
        appointment.setCancelledAt(LocalDateTime.now());
        appointmentMapper.updateById(appointment);

        LambdaQueryWrapper<PmsAppointmentQueue> queueWrapper = new LambdaQueryWrapper<>();
        queueWrapper.eq(PmsAppointmentQueue::getAppointmentId, id);
        queueMapper.delete(queueWrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointment confirmAppointment(Integer merchantId, Integer id) {
        PmsAppointment appointment = getAppointmentById(merchantId, id);

        if (!"pending".equals(appointment.getStatus())) {
            throw new BadRequestException("只能确认待处理的预约");
        }

        appointment.setStatus("confirmed");
        appointmentMapper.updateById(appointment);

        return appointment;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsAppointment allocateTechnician(Integer merchantId, Integer id, AppointmentAllocateRequest request) {
        PmsAppointment appointment = getAppointmentById(merchantId, id);

        if (request.getTechnicianId() != null) {
            boolean hasConflict = checkConflict(merchantId, request.getTechnicianId(),
                    appointment.getAppointmentDate(), appointment.getAppointmentTime(), id);
            if (hasConflict) {
                throw new BadRequestException("该技师在此时间段已有其他预约");
            }
            appointment.setTechnicianId(request.getTechnicianId());
        }

        if (request.getInternalNotes() != null) {
            appointment.setInternalNotes(request.getInternalNotes());
        }

        appointmentMapper.updateById(appointment);
        return appointment;
    }

    @Override
    public boolean checkConflict(Integer merchantId, Integer technicianId, LocalDate date, LocalTime time, Integer excludeId) {
        LambdaQueryWrapper<PmsAppointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointment::getMerchantId, merchantId)
               .eq(PmsAppointment::getTechnicianId, technicianId)
               .eq(PmsAppointment::getAppointmentDate, date)
               .eq(PmsAppointment::getAppointmentTime, time)
               .ne(PmsAppointment::getStatus, "cancelled");
        
        if (excludeId != null) {
            wrapper.ne(PmsAppointment::getId, excludeId);
        }
        
        long count = appointmentMapper.selectCount(wrapper);
        return count > 0;
    }

    @Override
    public List<OrderUnified> getOrdersAutoReleaseFunds(LocalDateTime threshold) {
        log.info("获取需要自动释放资金的订单列表，threshold: {}", threshold);
        return new ArrayList<>();
    }

    @Override
    public List<PmsAppointment> getCalendarData(Integer merchantId, AppointmentCalendarQuery query) {
        LambdaQueryWrapper<PmsAppointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointment::getMerchantId, merchantId);

        if (query.getStartDate() != null && query.getEndDate() != null) {
            wrapper.between(PmsAppointment::getAppointmentDate, query.getStartDate(), query.getEndDate());
        }
        if (query.getTechnicianId() != null) {
            wrapper.eq(PmsAppointment::getTechnicianId, query.getTechnicianId());
        }
        if (query.getStatus() != null && !query.getStatus().isEmpty()) {
            wrapper.eq(PmsAppointment::getStatus, query.getStatus());
        }

        wrapper.orderByAsc(PmsAppointment::getAppointmentDate)
                .orderByAsc(PmsAppointment::getAppointmentTime);

        return appointmentMapper.selectList(wrapper);
    }

    @Override
    public Map<String, Object> getAppointmentStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<PmsAppointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointment::getMerchantId, merchantId);
        wrapper.between(PmsAppointment::getAppointmentDate, startDate, endDate);

        List<PmsAppointment> appointments = appointmentMapper.selectList(wrapper);

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", appointments.size());
        stats.put("pending", appointments.stream().filter(a -> "pending".equals(a.getStatus())).count());
        stats.put("confirmed", appointments.stream().filter(a -> "confirmed".equals(a.getStatus())).count());
        stats.put("completed", appointments.stream().filter(a -> "completed".equals(a.getStatus())).count());
        stats.put("cancelled", appointments.stream().filter(a -> "cancelled".equals(a.getStatus())).count());

        stats.put("totalAmount", appointments.stream()
                .map(PmsAppointment::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add));

        stats.put("paidAmount", appointments.stream()
                .map(PmsAppointment::getPaidAmount)
                .filter(Objects::nonNull)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add));

        return stats;
    }

    private String generateAppointmentNo(Integer merchantId) {
        String dateStr = LocalDate.now().format(DATE_FORMATTER);
        String timeStr = LocalTime.now().format(TIME_FORMATTER);
        return "APT" + merchantId + dateStr + timeStr + (int)(Math.random() * 1000);
    }

    @Override
    public PmsAppointment getById(Integer id) {
        return appointmentMapper.selectById(id);
    }

    @Override
    public void updateById(PmsAppointment appointment) {
        appointmentMapper.updateById(appointment);
    }
}
