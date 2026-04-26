package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.AppointmentDTO;
import com.petshop.dto.UserPurchasedServiceDTO;
import com.petshop.entity.Appointment;
import com.petshop.entity.Merchant;
import com.petshop.entity.NoShowRecord;
import com.petshop.entity.Pet;
import com.petshop.entity.Queue;
import com.petshop.entity.Schedule;
import com.petshop.entity.PetService;
import com.petshop.entity.TimeSlot;
import com.petshop.entity.User;
import com.petshop.entity.UserBan;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@org.springframework.stereotype.Service
public class AppointmentService {
    
    @Autowired
    private AppointmentMapper appointmentMapper;
    
    @Autowired
    private ScheduleMapper scheduleMapper;
    
    @Autowired
    private TimeSlotMapper timeSlotMapper;
    
    @Autowired
    private QueueMapper queueMapper;
    
    @Autowired
    private NoShowRecordMapper noShowRecordMapper;
    
    @Autowired
    private UserBanMapper userBanMapper;
    
    @Autowired
    private UserMapper userMapper;
    
    @Autowired
    private PetServiceMapper serviceMapper;

    @Transactional
    public Appointment createAppointmentWithTimeSlot(Integer userId, Integer serviceId, Integer timeSlotId, 
                                                      Integer petId, String remark) {
        UserBan activeBan = userBanMapper.selectActiveBan(userId);
        if (activeBan != null) {
            throw new BadRequestException("您已被禁止预约，原因：" + activeBan.getBanReason() + 
                "，解禁时间：" + activeBan.getBanEnd());
        }
        
        PetService service = serviceMapper.selectByIdWithMerchant(serviceId);
        if (service == null) {
            throw new ResourceNotFoundException("服务", "id", serviceId);
        }
        
        if (!"enabled".equals(service.getStatus())) {
            throw new BadRequestException("该服务已下架");
        }
        
        TimeSlot timeSlot = timeSlotMapper.selectById(timeSlotId);
        if (timeSlot == null) {
            throw new ResourceNotFoundException("时间段", "id", timeSlotId);
        }
        
        if (timeSlot.getAvailableSlots() <= 0) {
            throw new BadRequestException("该时间段已无可用名额");
        }
        
        Schedule schedule = scheduleMapper.selectById(timeSlot.getScheduleId());
        if (schedule == null) {
            throw new ResourceNotFoundException("排班", "id", timeSlot.getScheduleId());
        }
        
        int locked = timeSlotMapper.lockSlot(timeSlotId);
        if (locked == 0) {
            throw new BadRequestException("预约失败，该时间段名额已被抢光");
        }
        
        try {
            Appointment appointment = new Appointment();
            appointment.setUserId(userId);
            appointment.setServiceId(serviceId);
            appointment.setMerchantId(service.getMerchantId());
            appointment.setPetId(petId);
            appointment.setScheduleId(schedule.getId());
            appointment.setTimeSlotId(timeSlotId);
            
            LocalDateTime appointmentTime = LocalDateTime.of(
                schedule.getScheduleDate(),
                timeSlot.getStartTime()
            );
            appointment.setAppointmentTime(appointmentTime);
            
            appointment.setTotalPrice(service.getPrice());
            appointment.setNotes(remark);
            appointment.setStatus("pending_payment");
            
            appointmentMapper.insert(appointment);
            
            return appointment;
        } catch (Exception e) {
            timeSlotMapper.releaseSlot(timeSlotId);
            throw new BadRequestException("创建预约失败：" + e.getMessage());
        }
    }

    @Transactional
    public Map<String, Object> payAppointment(Integer appointmentId, Integer userId, String payMethod) {
        Appointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null) {
            throw new ResourceNotFoundException("预约", "id", appointmentId);
        }
        
        if (!appointment.getUserId().equals(userId)) {
            throw new BadRequestException("无权支付该预约");
        }
        
        if (!"pending_payment".equals(appointment.getStatus())) {
            throw new BadRequestException("预约状态不正确，无法支付");
        }
        
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expireTime = appointment.getCreatedAt().plusMinutes(30);
        if (now.isAfter(expireTime)) {
            throw new BadRequestException("预约已超时，请重新预约");
        }
        
        appointment.setStatus("paid");
        appointment.setPaidAt(now);
        appointment.setTransactionId(generateTransactionId(payMethod));
        
        appointmentMapper.updateById(appointment);
        
        Map<String, Object> result = new HashMap<>();
        result.put("appointmentId", appointment.getId());
        result.put("transactionId", appointment.getTransactionId());
        result.put("paidAt", appointment.getPaidAt());
        result.put("amount", appointment.getTotalPrice());
        result.put("status", "success");
        
        return result;
    }

    @Transactional
    public Map<String, Object> cancelAppointment(Integer appointmentId, Integer userId, String reason) {
        Appointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null) {
            throw new ResourceNotFoundException("预约", "id", appointmentId);
        }
        
        if (!appointment.getUserId().equals(userId)) {
            throw new BadRequestException("无权取消该预约");
        }
        
        String status = appointment.getStatus();
        if (!"pending_payment".equals(status) && !"paid".equals(status)) {
            throw new BadRequestException("预约状态不正确，无法取消");
        }
        
        BigDecimal refundAmount = BigDecimal.ZERO;
        boolean recordNoShow = false;
        
        if ("paid".equals(status)) {
            LocalDateTime appointmentTime = appointment.getAppointmentTime();
            LocalDateTime now = LocalDateTime.now();
            long hoursDiff = java.time.Duration.between(now, appointmentTime).toHours();
            
            if (hoursDiff >= 24) {
                refundAmount = appointment.getTotalPrice();
            } else {
                refundAmount = BigDecimal.ZERO;
                recordNoShow = true;
            }
        }
        
        if (appointment.getTimeSlotId() != null) {
            timeSlotMapper.releaseSlot(appointment.getTimeSlotId());
        }
        
        appointment.setStatus("cancelled");
        appointment.setCancelledAt(LocalDateTime.now());
        appointment.setCancelReason(reason);
        appointment.setRefundAmount(refundAmount);
        
        appointmentMapper.updateById(appointment);
        
        if (recordNoShow) {
            NoShowRecord noShowRecord = new NoShowRecord();
            noShowRecord.setUserId(userId);
            noShowRecord.setAppointmentId(appointmentId);
            noShowRecord.setNoShowAt(LocalDateTime.now());
            noShowRecord.setReason("取消时间距预约时间不足24小时");
            noShowRecordMapper.insert(noShowRecord);
            
            checkAndCreateUserBan(userId);
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("appointmentId", appointmentId);
        result.put("status", "cancelled");
        result.put("refundAmount", refundAmount);
        result.put("cancelledAt", appointment.getCancelledAt());
        
        return result;
    }

    @Scheduled(fixedRate = 60000)
    @Transactional
    public void expireUnpaidAppointments() {
        LocalDateTime expireTime = LocalDateTime.now().minusMinutes(30);
        
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<Appointment>()
            .eq(Appointment::getStatus, "pending_payment")
            .lt(Appointment::getCreatedAt, expireTime);
        
        List<Appointment> expiredAppointments = appointmentMapper.selectList(wrapper);
        
        for (Appointment appointment : expiredAppointments) {
            if (appointment.getTimeSlotId() != null) {
                timeSlotMapper.releaseSlot(appointment.getTimeSlotId());
            }
            
            appointment.setStatus("cancelled");
            appointment.setCancelledAt(LocalDateTime.now());
            appointment.setCancelReason("支付超时自动取消");
            appointmentMapper.updateById(appointment);
        }
    }

    public Map<String, Object> getAppointmentDetail(Integer appointmentId, Integer userId) {
        Appointment appointment = appointmentMapper.selectByIdWithRelations(appointmentId);
        if (appointment == null) {
            throw new ResourceNotFoundException("预约", "id", appointmentId);
        }
        
        if (!appointment.getUserId().equals(userId)) {
            throw new BadRequestException("无权查看该预约");
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("appointment", convertToDTO(appointment));
        
        if ("paid".equals(appointment.getStatus()) && appointment.getMerchantId() != null) {
            Queue queue = queueMapper.selectByAppointmentId(appointmentId);
            if (queue != null) {
                Integer position = queueMapper.selectQueuePosition(
                    appointment.getMerchantId(), 
                    appointmentId
                );
                
                Map<String, Object> queueInfo = new HashMap<>();
                queueInfo.put("queueNumber", queue.getQueueNumber());
                queueInfo.put("position", position);
                queueInfo.put("status", queue.getStatus());
                queueInfo.put("checkInAt", queue.getCheckInAt());
                
                result.put("queueInfo", queueInfo);
            }
        }
        
        return result;
    }

    public Map<String, Object> getUserAppointments(Integer userId, String status, int page, int size) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<Appointment>()
            .eq(Appointment::getUserId, userId)
            .orderByDesc(Appointment::getCreatedAt);
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Appointment::getStatus, status);
        }
        
        Page<Appointment> appointmentPage = appointmentMapper.selectPage(
            new Page<>(page, size), wrapper
        );
        
        List<AppointmentDTO> dtos = appointmentPage.getRecords().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        
        Map<String, Object> result = new HashMap<>();
        result.put("data", dtos);
        result.put("total", appointmentPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) appointmentPage.getTotal() / size));
        
        return result;
    }

    public Map<String, Object> getMerchantAppointments(Integer merchantId, String status, LocalDate date, 
                                                        int page, int size) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<Appointment>()
            .eq(Appointment::getMerchantId, merchantId)
            .orderByDesc(Appointment::getAppointmentTime);
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Appointment::getStatus, status);
        }
        
        if (date != null) {
            LocalDateTime startOfDay = date.atStartOfDay();
            LocalDateTime endOfDay = date.atTime(LocalTime.MAX);
            wrapper.between(Appointment::getAppointmentTime, startOfDay, endOfDay);
        }
        
        Page<Appointment> appointmentPage = appointmentMapper.selectPage(
            new Page<>(page, size), wrapper
        );
        
        List<AppointmentDTO> dtos = appointmentPage.getRecords().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        
        Map<String, Object> result = new HashMap<>();
        result.put("data", dtos);
        result.put("total", appointmentPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) appointmentPage.getTotal() / size));
        
        return result;
    }

    @Transactional
    public Map<String, Object> checkIn(Integer appointmentId, Integer userId) {
        Appointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null) {
            throw new ResourceNotFoundException("预约", "id", appointmentId);
        }
        
        if (!appointment.getUserId().equals(userId)) {
            throw new BadRequestException("无权签到该预约");
        }
        
        if (!"paid".equals(appointment.getStatus())) {
            throw new BadRequestException("预约状态不正确，无法签到");
        }
        
        Queue existingQueue = queueMapper.selectByAppointmentId(appointmentId);
        if (existingQueue != null) {
            Map<String, Object> result = new HashMap<>();
            result.put("queueNumber", existingQueue.getQueueNumber());
            result.put("status", existingQueue.getStatus());
            result.put("message", "已签到");
            return result;
        }
        
        Integer maxQueueNumber = queueMapper.selectMaxQueueNumberToday(appointment.getMerchantId());
        int queueNumber = (maxQueueNumber != null ? maxQueueNumber : 0) + 1;
        
        Queue queue = new Queue();
        queue.setMerchantId(appointment.getMerchantId());
        queue.setAppointmentId(appointmentId);
        queue.setQueueNumber(queueNumber);
        queue.setStatus("waiting");
        queue.setCheckInAt(LocalDateTime.now());
        
        queueMapper.insert(queue);
        
        appointment.setQueueNumber(queueNumber);
        appointment.setCheckedInAt(LocalDateTime.now());
        appointmentMapper.updateById(appointment);
        
        Map<String, Object> result = new HashMap<>();
        result.put("queueNumber", queueNumber);
        result.put("status", "waiting");
        result.put("message", "签到成功");
        
        return result;
    }

    @Scheduled(fixedRate = 300000)
    @Transactional
    public void markNoShowForMissedAppointments() {
        LocalDateTime endOfBusinessDay = LocalDateTime.now().withHour(18).withMinute(0).withSecond(0);
        LocalDateTime now = LocalDateTime.now();
        
        if (now.isBefore(endOfBusinessDay)) {
            return;
        }
        
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<Appointment>()
            .eq(Appointment::getStatus, "paid")
            .lt(Appointment::getAppointmentTime, now.minusHours(1));
        
        List<Appointment> missedAppointments = appointmentMapper.selectList(wrapper);
        
        for (Appointment appointment : missedAppointments) {
            appointment.setStatus("no_show");
            appointment.setCancelledAt(LocalDateTime.now());
            appointmentMapper.updateById(appointment);
            
            NoShowRecord noShowRecord = new NoShowRecord();
            noShowRecord.setUserId(appointment.getUserId());
            noShowRecord.setAppointmentId(appointment.getId());
            noShowRecord.setNoShowAt(LocalDateTime.now());
            noShowRecord.setReason("未按时就诊");
            noShowRecordMapper.insert(noShowRecord);
            
            checkAndCreateUserBan(appointment.getUserId());
        }
    }

    private void checkAndCreateUserBan(Integer userId) {
        int noShowCount = noShowRecordMapper.countByUserIdInRecentMonths(userId, 3);
        
        if (noShowCount >= 3) {
            UserBan activeBan = userBanMapper.selectActiveBan(userId);
            if (activeBan == null) {
                UserBan userBan = new UserBan();
                userBan.setUserId(userId);
                userBan.setBanReason("3个月内累计3次缺席");
                userBan.setBanStart(LocalDateTime.now());
                userBan.setBanEnd(LocalDateTime.now().plusDays(30));
                userBan.setStatus("active");
                userBanMapper.insert(userBan);
            }
        }
    }

    private String generateTransactionId(String payMethod) {
        String prefix = "PAY";
        if ("wechat".equals(payMethod)) {
            prefix = "WX";
        } else if ("alipay".equals(payMethod)) {
            prefix = "ALI";
        } else if ("bank".equals(payMethod)) {
            prefix = "BNK";
        }
        
        return prefix + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    public Appointment create(Appointment appointment) {
        appointment.setStatus("pending_payment");
        appointmentMapper.insert(appointment);
        return appointment;
    }

    public Appointment findById(Integer id) {
        return appointmentMapper.selectById(id);
    }

    public Appointment findByIdWithRelations(Integer id) {
        return appointmentMapper.selectByIdWithRelations(id);
    }

    public List<Appointment> findByUserId(Integer userId) {
        return appointmentMapper.selectList(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId));
    }

    public List<Appointment> findByMerchantId(Integer merchantId) {
        return appointmentMapper.selectList(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getMerchantId, merchantId));
    }

    public Appointment update(Appointment appointment) {
        appointmentMapper.updateById(appointment);
        return appointment;
    }

    public void delete(Integer id) {
        appointmentMapper.deleteById(id);
    }

    public Map<String, Object> findPurchasedServices(Integer userId, String keyword, String status, int page, int pageSize) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId)
                .orderByDesc(Appointment::getCreatedAt);
        
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(Appointment::getNotes, keyword.trim())
                    .or().like(Appointment::getNotes, keyword.trim()));
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Appointment::getStatus, status);
        }
        
        Page<Appointment> appointmentPage = appointmentMapper.selectPage(
                new Page<>(page, pageSize), wrapper);
        
        List<UserPurchasedServiceDTO> dtos = appointmentPage.getRecords().stream()
                .map(this::convertToPurchasedServiceDTO)
                .collect(Collectors.toList());
        
        Map<String, Object> result = new HashMap<>();
        result.put("data", dtos);
        result.put("total", appointmentPage.getTotal());
        result.put("page", page);
        result.put("pageSize", pageSize);
        result.put("totalPages", (int) Math.ceil((double) appointmentPage.getTotal() / pageSize));
        return result;
    }

    private UserPurchasedServiceDTO convertToPurchasedServiceDTO(Appointment appointment) {
        String serviceStatus = mapAppointmentStatusToServiceStatus(appointment.getStatus());
        
        PetService service = appointment.getService();
        if (service == null) {
            service = new PetService();
            service.setName("未知服务");
            service.setDescription("");
        }
        
        Merchant merchant = appointment.getMerchant();
        if (merchant == null) {
            merchant = new Merchant();
            merchant.setId(0);
            merchant.setName("未知商家");
        }

        return UserPurchasedServiceDTO.builder()
                .id(appointment.getId())
                .name(service.getName())
                .merchant(merchant.getName())
                .merchantId(merchant.getId())
                .price(appointment.getTotalPrice())
                .purchaseDate(appointment.getCreatedAt())
                .expiryDate(appointment.getAppointmentTime())
                .status(serviceStatus)
                .category(service.getDescription() != null && !service.getDescription().isEmpty() ? "General" : "General")
                .serviceId(service.getId())
                .build();
    }

    private String mapAppointmentStatusToServiceStatus(String appointmentStatus) {
        if (appointmentStatus == null) {
            return "active";
        }
        switch (appointmentStatus) {
            case "completed":
                return "used";
            case "confirmed":
                return "active";
            case "cancelled":
                return "expired";
            default:
                return "active";
        }
    }

    @Transactional
    public Appointment createAppointment(User user, PetService service, Pet pet, 
                                         LocalDateTime appointmentTime, String remark) {
        Appointment appointment = new Appointment();
        appointment.setUser(user);
        appointment.setService(service);
        appointment.setMerchant(service.getMerchant());
        appointment.setPet(pet);
        appointment.setAppointmentTime(appointmentTime);
        appointment.setNotes(remark);
        appointment.setTotalPrice(service.getPrice());
        appointment.setStatus("pending_payment");
        appointmentMapper.insert(appointment);
        return appointment;
    }

    public Map<String, Object> findByUserIdWithFilters(Integer userId, String status, String keyword,
                                                        LocalDateTime startDate, LocalDateTime endDate,
                                                        int page, int pageSize) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId)
                .orderByDesc(Appointment::getCreatedAt);
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Appointment::getStatus, status);
        }
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(Appointment::getNotes, keyword.trim())
                    .or().like(Appointment::getNotes, keyword.trim()));
        }
        if (startDate != null) {
            wrapper.ge(Appointment::getCreatedAt, startDate);
        }
        if (endDate != null) {
            wrapper.le(Appointment::getCreatedAt, endDate);
        }
        
        Page<Appointment> appointmentPage = appointmentMapper.selectPage(
                new Page<>(page, pageSize), wrapper);
        
        List<AppointmentDTO> dtos = appointmentPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        Map<String, Object> result = new HashMap<>();
        result.put("data", dtos);
        result.put("total", appointmentPage.getTotal());
        result.put("page", page);
        result.put("pageSize", pageSize);
        result.put("totalPages", (int) Math.ceil((double) appointmentPage.getTotal() / pageSize));
        return result;
    }

    public AppointmentDTO findByIdAndUserId(Integer id, Integer userId) {
        Appointment appointment = appointmentMapper.selectById(id);
        if (appointment == null || !appointment.getUserId().equals(userId)) {
            return null;
        }
        return convertToDTO(appointment);
    }

    public Map<String, Long> getAppointmentStats(Integer userId) {
        Map<String, Long> stats = new HashMap<>();
        stats.put("total", appointmentMapper.selectCount(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId)));
        stats.put("pending", appointmentMapper.selectCount(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId).eq(Appointment::getStatus, "pending")));
        stats.put("confirmed", appointmentMapper.selectCount(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId).eq(Appointment::getStatus, "confirmed")));
        stats.put("completed", appointmentMapper.selectCount(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId).eq(Appointment::getStatus, "completed")));
        stats.put("cancelled", appointmentMapper.selectCount(new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, userId).eq(Appointment::getStatus, "cancelled")));
        return stats;
    }

    private AppointmentDTO convertToDTO(Appointment appointment) {
        PetService service = appointment.getService();
        if (service == null) {
            service = new PetService();
            service.setId(0);
            service.setName("未知服务");
            service.setPrice(BigDecimal.ZERO);
            service.setDuration(0);
        }
        
        Merchant merchant = appointment.getMerchant();
        if (merchant == null) {
            merchant = new Merchant();
            merchant.setId(0);
            merchant.setName("未知商家");
            merchant.setPhone("");
            merchant.setAddress("");
        }
        
        Pet pet = appointment.getPet();
        if (pet == null) {
            pet = new Pet();
            pet.setId(0);
            pet.setName("未知宠物");
            pet.setType("未知");
        }

        return AppointmentDTO.builder()
                .id(appointment.getId())
                .userId(appointment.getUser() != null ? appointment.getUser().getId() : null)
                .serviceId(service.getId())
                .merchantId(merchant.getId())
                .serviceName(service.getName())
                .merchantName(merchant.getName())
                .appointmentTime(appointment.getAppointmentTime())
                .status(appointment.getStatus())
                .remark(appointment.getNotes())
                .totalPrice(appointment.getTotalPrice())
                .petId(pet.getId())
                .petName(pet.getName())
                .petType(pet.getType())
                .merchantPhone(merchant.getPhone())
                .merchantAddress(merchant.getAddress())
                .servicePrice(service.getPrice())
                .serviceDuration(service.getDuration())
                .createdAt(appointment.getCreatedAt())
                .updatedAt(appointment.getUpdatedAt())
                .build();
    }
}
