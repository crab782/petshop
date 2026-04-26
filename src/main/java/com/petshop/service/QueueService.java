package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.petshop.dto.CallNextResultDTO;
import com.petshop.dto.CheckInResultDTO;
import com.petshop.dto.CompleteResultDTO;
import com.petshop.dto.CurrentQueueDTO;
import com.petshop.dto.QueueStatusDTO;
import com.petshop.dto.WaitingQueueItemDTO;
import com.petshop.entity.Appointment;
import com.petshop.entity.Pet;
import com.petshop.entity.Queue;
import com.petshop.entity.TimeSlot;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.PetMapper;
import com.petshop.mapper.QueueMapper;
import com.petshop.mapper.TimeSlotMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class QueueService {

    private static final int DEFAULT_SERVICE_DURATION_MINUTES = 15;

    @Autowired
    private QueueMapper queueMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private TimeSlotMapper timeSlotMapper;

    @Autowired
    private PetMapper petMapper;

    @Transactional
    public CheckInResultDTO checkIn(Integer appointmentId, Integer userId) {
        Appointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null) {
            throw new BadRequestException("预约不存在");
        }
        if (!appointment.getUserId().equals(userId)) {
            throw new BadRequestException("无权操作此预约");
        }
        if (!"paid".equals(appointment.getStatus())) {
            throw new BadRequestException("预约状态不允许签到，当前状态: " + appointment.getStatus());
        }
        LocalDate today = LocalDate.now();
        LocalDate appointmentDate = appointment.getAppointmentTime().toLocalDate();
        if (!appointmentDate.equals(today)) {
            throw new BadRequestException("只能签到今天的预约");
        }
        Queue existingQueue = queueMapper.selectByAppointmentId(appointmentId);
        if (existingQueue != null) {
            throw new BadRequestException("该预约已签到");
        }
        String checkInType = determineCheckInType(appointment);
        Integer queueNumber = generateQueueNumber(appointment.getMerchantId());
        Queue queue = new Queue();
        queue.setMerchantId(appointment.getMerchantId());
        queue.setAppointmentId(appointmentId);
        queue.setQueueNumber(queueNumber);
        queue.setStatus("waiting");
        queue.setCheckInAt(LocalDateTime.now());
        queueMapper.insert(queue);
        appointment.setStatus("checked_in");
        appointment.setCheckedInAt(LocalDateTime.now());
        appointmentMapper.updateById(appointment);
        Integer position = calculateQueuePosition(queue.getId());
        Integer estimatedWaitMinutes = estimateWaitTime(appointment.getMerchantId(), position);
        String message = buildCheckInMessage(checkInType, queueNumber, position);
        return CheckInResultDTO.builder()
                .queueId(queue.getId())
                .queueNumber(queueNumber)
                .position(position)
                .estimatedWaitMinutes(estimatedWaitMinutes)
                .checkInType(checkInType)
                .message(message)
                .checkInAt(queue.getCheckInAt())
                .build();
    }

    public QueueStatusDTO getQueueStatus(Integer appointmentId, Integer userId) {
        Appointment appointment = appointmentMapper.selectById(appointmentId);
        if (appointment == null) {
            throw new BadRequestException("预约不存在");
        }
        if (!appointment.getUserId().equals(userId)) {
            throw new BadRequestException("无权查看此预约");
        }
        Queue queue = queueMapper.selectByAppointmentId(appointmentId);
        if (queue == null) {
            return null;
        }
        Integer position = calculateQueuePosition(queue.getId());
        Integer estimatedWaitMinutes = estimateWaitTime(appointment.getMerchantId(), position);
        Integer currentServingNumber = getCurrentServingNumber(appointment.getMerchantId());
        String checkInType = determineCheckInType(appointment);
        return QueueStatusDTO.builder()
                .queueId(queue.getId())
                .queueNumber(queue.getQueueNumber())
                .position(position)
                .estimatedWaitMinutes(estimatedWaitMinutes)
                .status(queue.getStatus())
                .currentServingNumber(currentServingNumber)
                .checkInType(checkInType)
                .checkInAt(queue.getCheckInAt())
                .appointmentTime(appointment.getAppointmentTime())
                .build();
    }

    public List<WaitingQueueItemDTO> getWaitingQueue(Integer merchantId) {
        List<Queue> queues = queueMapper.selectWaitingQueue(merchantId);
        List<WaitingQueueItemDTO> result = new ArrayList<>();
        for (Queue queue : queues) {
            Appointment appointment = appointmentMapper.selectByIdWithRelations(queue.getAppointmentId());
            if (appointment == null) {
                continue;
            }
            String checkInType = determineCheckInType(appointment);
            Pet pet = appointment.getPet();
            String petName = pet != null ? pet.getName() : "未知宠物";
            String petType = pet != null ? pet.getType() : "未知";
            String serviceName = appointment.getService() != null ? appointment.getService().getName() : "未知服务";
            WaitingQueueItemDTO item = WaitingQueueItemDTO.builder()
                    .queueId(queue.getId())
                    .queueNumber(queue.getQueueNumber())
                    .appointmentId(queue.getAppointmentId())
                    .username(queue.getUsername())
                    .phone(queue.getPhone())
                    .petName(petName)
                    .petType(petType)
                    .serviceName(serviceName)
                    .appointmentTime(queue.getAppointmentTime())
                    .checkInAt(queue.getCheckInAt())
                    .status(queue.getStatus())
                    .checkInType(checkInType)
                    .build();
            result.add(item);
        }
        return sortWaitingQueue(result);
    }

    @Transactional
    public CallNextResultDTO callNext(Integer merchantId) {
        List<Queue> waitingQueues = queueMapper.selectWaitingQueue(merchantId);
        if (waitingQueues.isEmpty()) {
            return null;
        }
        Queue nextQueue = waitingQueues.get(0);
        queueMapper.callQueue(nextQueue.getId());
        Appointment appointment = appointmentMapper.selectByIdWithRelations(nextQueue.getAppointmentId());
        if (appointment != null) {
            appointment.setStatus("in_service");
            appointment.setInServiceAt(LocalDateTime.now());
            appointmentMapper.updateById(appointment);
        }
        Integer waitingCount = waitingQueues.size() - 1;
        Pet pet = appointment != null ? appointment.getPet() : null;
        String petName = pet != null ? pet.getName() : "未知宠物";
        String petType = pet != null ? pet.getType() : "未知";
        String serviceName = appointment != null && appointment.getService() != null 
                ? appointment.getService().getName() : "未知服务";
        return CallNextResultDTO.builder()
                .queueId(nextQueue.getId())
                .queueNumber(nextQueue.getQueueNumber())
                .appointmentId(nextQueue.getAppointmentId())
                .username(nextQueue.getUsername())
                .phone(nextQueue.getPhone())
                .petName(petName)
                .petType(petType)
                .serviceName(serviceName)
                .appointmentTime(nextQueue.getAppointmentTime())
                .message("请 " + nextQueue.getQueueNumber() + " 号客户到服务台")
                .waitingCount(waitingCount)
                .build();
    }

    @Transactional
    public CallNextResultDTO completeService(Integer queueId, Integer merchantId) {
        Queue queue = queueMapper.selectById(queueId);
        if (queue == null) {
            throw new BadRequestException("排队记录不存在");
        }
        if (!queue.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此排队记录");
        }
        if (!"called".equals(queue.getStatus())) {
            throw new BadRequestException("排队状态不正确，当前状态: " + queue.getStatus());
        }
        queue.setStatus("completed");
        queue.setServedAt(LocalDateTime.now());
        queueMapper.updateById(queue);
        Appointment appointment = appointmentMapper.selectById(queue.getAppointmentId());
        if (appointment != null) {
            appointment.setStatus("completed");
            appointment.setCompletedAt(LocalDateTime.now());
            appointmentMapper.updateById(appointment);
        }
        List<Queue> waitingQueues = queueMapper.selectWaitingQueue(merchantId);
        if (waitingQueues.isEmpty()) {
            return null;
        }
        Queue nextQueue = waitingQueues.get(0);
        queueMapper.callQueue(nextQueue.getId());
        Appointment nextAppointment = appointmentMapper.selectByIdWithRelations(nextQueue.getAppointmentId());
        if (nextAppointment != null) {
            nextAppointment.setStatus("in_service");
            nextAppointment.setInServiceAt(LocalDateTime.now());
            appointmentMapper.updateById(nextAppointment);
        }
        Pet pet = nextAppointment != null ? nextAppointment.getPet() : null;
        String petName = pet != null ? pet.getName() : "未知宠物";
        String petType = pet != null ? pet.getType() : "未知";
        String serviceName = nextAppointment != null && nextAppointment.getService() != null 
                ? nextAppointment.getService().getName() : "未知服务";
        return CallNextResultDTO.builder()
                .queueId(nextQueue.getId())
                .queueNumber(nextQueue.getQueueNumber())
                .appointmentId(nextQueue.getAppointmentId())
                .username(nextQueue.getUsername())
                .phone(nextQueue.getPhone())
                .petName(petName)
                .petType(petType)
                .serviceName(serviceName)
                .appointmentTime(nextQueue.getAppointmentTime())
                .message("请 " + nextQueue.getQueueNumber() + " 号客户到服务台")
                .waitingCount(waitingQueues.size() - 1)
                .build();
    }

    @Transactional
    public CallNextResultDTO skipCustomer(Integer queueId, Integer merchantId, String reason) {
        Queue queue = queueMapper.selectById(queueId);
        if (queue == null) {
            throw new BadRequestException("排队记录不存在");
        }
        if (!queue.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此排队记录");
        }
        if (!"waiting".equals(queue.getStatus()) && !"called".equals(queue.getStatus())) {
            throw new BadRequestException("排队状态不正确，当前状态: " + queue.getStatus());
        }
        queue.setStatus("skipped");
        queueMapper.updateById(queue);
        List<Queue> waitingQueues = queueMapper.selectWaitingQueue(merchantId);
        if (waitingQueues.isEmpty()) {
            return null;
        }
        Queue nextQueue = waitingQueues.get(0);
        queueMapper.callQueue(nextQueue.getId());
        Appointment appointment = appointmentMapper.selectByIdWithRelations(nextQueue.getAppointmentId());
        if (appointment != null) {
            appointment.setStatus("in_service");
            appointment.setInServiceAt(LocalDateTime.now());
            appointmentMapper.updateById(appointment);
        }
        Pet pet = appointment != null ? appointment.getPet() : null;
        String petName = pet != null ? pet.getName() : "未知宠物";
        String petType = pet != null ? pet.getType() : "未知";
        String serviceName = appointment != null && appointment.getService() != null 
                ? appointment.getService().getName() : "未知服务";
        return CallNextResultDTO.builder()
                .queueId(nextQueue.getId())
                .queueNumber(nextQueue.getQueueNumber())
                .appointmentId(nextQueue.getAppointmentId())
                .username(nextQueue.getUsername())
                .phone(nextQueue.getPhone())
                .petName(petName)
                .petType(petType)
                .serviceName(serviceName)
                .appointmentTime(nextQueue.getAppointmentTime())
                .message("请 " + nextQueue.getQueueNumber() + " 号客户到服务台")
                .waitingCount(waitingQueues.size() - 1)
                .build();
    }

    public Integer calculateQueuePosition(Integer queueId) {
        Queue queue = queueMapper.selectById(queueId);
        if (queue == null) {
            return 0;
        }
        if (!"waiting".equals(queue.getStatus())) {
            return 0;
        }
        Long count = queueMapper.selectCount(new LambdaQueryWrapper<Queue>()
                .eq(Queue::getMerchantId, queue.getMerchantId())
                .eq(Queue::getStatus, "waiting")
                .lt(Queue::getQueueNumber, queue.getQueueNumber()));
        return count.intValue() + 1;
    }

    public Integer estimateWaitTime(Integer merchantId, Integer position) {
        if (position == null || position <= 0) {
            return 0;
        }
        return position * DEFAULT_SERVICE_DURATION_MINUTES;
    }

    private String determineCheckInType(Appointment appointment) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime appointmentTime = appointment.getAppointmentTime();
        TimeSlot timeSlot = null;
        if (appointment.getTimeSlotId() != null) {
            timeSlot = timeSlotMapper.selectById(appointment.getTimeSlotId());
        }
        if (timeSlot != null) {
            LocalTime slotStart = timeSlot.getStartTime();
            LocalTime slotEnd = timeSlot.getEndTime();
            LocalTime currentTime = now.toLocalTime();
            LocalTime slotStartToday = slotStart;
            LocalTime slotEndToday = slotEnd;
            if (currentTime.isBefore(slotStartToday)) {
                return "early";
            } else if (currentTime.isAfter(slotEndToday)) {
                return "late";
            } else {
                return "normal";
            }
        }
        LocalTime appointmentLocalTime = appointmentTime.toLocalTime();
        LocalTime currentTime = now.toLocalTime();
        int earlyThresholdMinutes = 30;
        int lateThresholdMinutes = 60;
        LocalTime earlyBoundary = appointmentLocalTime.minusMinutes(earlyThresholdMinutes);
        LocalTime lateBoundary = appointmentLocalTime.plusMinutes(lateThresholdMinutes);
        if (currentTime.isBefore(earlyBoundary)) {
            return "early";
        } else if (currentTime.isAfter(lateBoundary)) {
            return "late";
        } else {
            return "normal";
        }
    }

    private Integer generateQueueNumber(Integer merchantId) {
        Integer maxNumber = queueMapper.selectMaxQueueNumberToday(merchantId);
        return maxNumber == null ? 1 : maxNumber + 1;
    }

    private Integer getCurrentServingNumber(Integer merchantId) {
        LambdaQueryWrapper<Queue> wrapper = new LambdaQueryWrapper<Queue>()
                .eq(Queue::getMerchantId, merchantId)
                .eq(Queue::getStatus, "called")
                .orderByDesc(Queue::getCalledAt)
                .last("LIMIT 1");
        Queue currentQueue = queueMapper.selectOne(wrapper);
        return currentQueue != null ? currentQueue.getQueueNumber() : 0;
    }

    private String buildCheckInMessage(String checkInType, Integer queueNumber, Integer position) {
        StringBuilder message = new StringBuilder();
        message.append("签到成功！您的排队号码是 ").append(queueNumber).append(" 号");
        switch (checkInType) {
            case "early":
                message.append("（提前签到）");
                break;
            case "late":
                message.append("（迟到签到，将排在队尾）");
                break;
            default:
                message.append("（正常签到）");
        }
        message.append("，前面还有 ").append(position - 1).append(" 人等待");
        return message.toString();
    }

    private List<WaitingQueueItemDTO> sortWaitingQueue(List<WaitingQueueItemDTO> queue) {
        List<WaitingQueueItemDTO> normalCheckIns = queue.stream()
                .filter(item -> "normal".equals(item.getCheckInType()))
                .sorted((a, b) -> a.getAppointmentTime().compareTo(b.getAppointmentTime()))
                .collect(Collectors.toList());
        List<WaitingQueueItemDTO> earlyCheckIns = queue.stream()
                .filter(item -> "early".equals(item.getCheckInType()))
                .sorted((a, b) -> a.getCheckInAt().compareTo(b.getCheckInAt()))
                .collect(Collectors.toList());
        List<WaitingQueueItemDTO> lateCheckIns = queue.stream()
                .filter(item -> "late".equals(item.getCheckInType()))
                .sorted((a, b) -> a.getCheckInAt().compareTo(b.getCheckInAt()))
                .collect(Collectors.toList());
        List<WaitingQueueItemDTO> result = new ArrayList<>();
        result.addAll(normalCheckIns);
        result.addAll(earlyCheckIns);
        result.addAll(lateCheckIns);
        return result;
    }

    public CurrentQueueDTO getCurrentQueueInfo(Integer merchantId, String merchantName) {
        Integer currentServingNumber = getCurrentServingNumber(merchantId);
        List<Queue> waitingQueues = queueMapper.selectWaitingQueue(merchantId);
        Integer waitingCount = waitingQueues.size();
        return CurrentQueueDTO.builder()
                .currentServingNumber(currentServingNumber)
                .waitingCount(waitingCount)
                .merchantName(merchantName)
                .build();
    }

    @Transactional
    public CompleteResultDTO completeServiceWithResult(Integer queueId, Integer merchantId) {
        Queue queue = queueMapper.selectById(queueId);
        if (queue == null) {
            throw new BadRequestException("排队记录不存在");
        }
        if (!queue.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作此排队记录");
        }
        if (!"called".equals(queue.getStatus())) {
            throw new BadRequestException("排队状态不正确，当前状态: " + queue.getStatus());
        }
        queue.setStatus("completed");
        queue.setServedAt(LocalDateTime.now());
        queueMapper.updateById(queue);
        Appointment appointment = appointmentMapper.selectById(queue.getAppointmentId());
        if (appointment != null) {
            appointment.setStatus("completed");
            appointment.setCompletedAt(LocalDateTime.now());
            appointmentMapper.updateById(appointment);
        }
        List<Queue> waitingQueues = queueMapper.selectWaitingQueue(merchantId);
        Integer waitingCount = waitingQueues.size();
        CallNextResultDTO nextCustomer = null;
        if (!waitingQueues.isEmpty()) {
            Queue nextQueue = waitingQueues.get(0);
            queueMapper.callQueue(nextQueue.getId());
            Appointment nextAppointment = appointmentMapper.selectByIdWithRelations(nextQueue.getAppointmentId());
            if (nextAppointment != null) {
                nextAppointment.setStatus("in_service");
                nextAppointment.setInServiceAt(LocalDateTime.now());
                appointmentMapper.updateById(nextAppointment);
            }
            Pet pet = nextAppointment != null ? nextAppointment.getPet() : null;
            String petName = pet != null ? pet.getName() : "未知宠物";
            String petType = pet != null ? pet.getType() : "未知";
            String serviceName = nextAppointment != null && nextAppointment.getService() != null 
                    ? nextAppointment.getService().getName() : "未知服务";
            nextCustomer = CallNextResultDTO.builder()
                    .queueId(nextQueue.getId())
                    .queueNumber(nextQueue.getQueueNumber())
                    .appointmentId(nextQueue.getAppointmentId())
                    .username(nextQueue.getUsername())
                    .phone(nextQueue.getPhone())
                    .petName(petName)
                    .petType(petType)
                    .serviceName(serviceName)
                    .appointmentTime(nextQueue.getAppointmentTime())
                    .message("请 " + nextQueue.getQueueNumber() + " 号客户到服务台")
                    .waitingCount(waitingQueues.size() - 1)
                    .build();
        }
        return CompleteResultDTO.builder()
                .queueId(queueId)
                .queueNumber(queue.getQueueNumber())
                .appointmentId(queue.getAppointmentId())
                .message("服务完成")
                .waitingCount(waitingCount)
                .nextCustomer(nextCustomer)
                .build();
    }
}
