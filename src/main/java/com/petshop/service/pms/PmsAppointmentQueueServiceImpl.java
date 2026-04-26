package com.petshop.service.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.pms.QueueInfoVO;
import com.petshop.entity.pms.PmsAppointment;
import com.petshop.entity.pms.PmsAppointmentQueue;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.pms.PmsAppointmentMapper;
import com.petshop.mapper.pms.PmsAppointmentQueueMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsAppointmentQueueServiceImpl implements PmsAppointmentQueueService {

    @Autowired
    private PmsAppointmentQueueMapper queueMapper;

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

    @Override
    public List<QueueInfoVO> getQueueList(Integer merchantId) {
        LambdaQueryWrapper<PmsAppointmentQueue> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentQueue::getMerchantId, merchantId)
                .eq(PmsAppointmentQueue::getStatus, "waiting")
                .orderByAsc(PmsAppointmentQueue::getCreatedAt);

        List<PmsAppointmentQueue> queues = queueMapper.selectList(wrapper);

        return queues.stream().map(queue -> {
            QueueInfoVO vo = new QueueInfoVO();
            vo.setAppointmentId(queue.getAppointmentId());
            vo.setQueueNumber(queue.getQueueNumber());
            vo.setExpectedTime(queue.getExpectedTime());
            vo.setActualStartTime(queue.getActualStartTime());
            vo.setActualEndTime(queue.getActualEndTime());
            vo.setWaitDuration(queue.getWaitDuration());
            vo.setStatus(queue.getStatus());

            PmsAppointment appointment = appointmentMapper.selectById(queue.getAppointmentId());
            if (appointment != null) {
                vo.setCustomerName(appointment.getUsername());
                vo.setPetName(appointment.getPetName());
                vo.setServiceItemName(appointment.getServiceItemName());
                vo.setTechnicianName(appointment.getTechnicianName());
            }

            return vo;
        }).collect(Collectors.toList());
    }

    @Override
    public QueueInfoVO getCurrentQueue(Integer merchantId) {
        LambdaQueryWrapper<PmsAppointmentQueue> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsAppointmentQueue::getMerchantId, merchantId)
                .eq(PmsAppointmentQueue::getStatus, "waiting")
                .orderByAsc(PmsAppointmentQueue::getCreatedAt)
                .last("LIMIT 1");

        PmsAppointmentQueue queue = queueMapper.selectOne(wrapper);
        if (queue == null) {
            return null;
        }

        return convertToVO(queue);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void callNext(Integer merchantId) {
        PmsAppointmentQueue queue = getCurrentQueue(merchantId);
        if (queue == null) {
            throw new BadRequestException("当前没有等待的预约");
        }

        log.info("商家 {} 叫号：{}", merchantId, queue.getQueueNumber());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void startService(Integer merchantId, Integer queueId) {
        PmsAppointmentQueue queue = queueMapper.selectById(queueId);
        if (queue == null || !queue.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("排队记录不存在");
        }

        if (!"waiting".equals(queue.getStatus())) {
            throw new BadRequestException("该预约不在等待状态");
        }

        queue.setStatus("in_progress");
        queue.setActualStartTime(LocalDateTime.now());
        queueMapper.updateById(queue);

        PmsAppointment appointment = appointmentMapper.selectById(queue.getAppointmentId());
        if (appointment != null) {
            appointment.setStatus("in_progress");
            appointmentMapper.updateById(appointment);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void completeService(Integer merchantId, Integer queueId) {
        PmsAppointmentQueue queue = queueMapper.selectById(queueId);
        if (queue == null || !queue.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("排队记录不存在");
        }

        queue.setStatus("completed");
        queue.setActualEndTime(LocalDateTime.now());
        if (queue.getActualStartTime() != null) {
            long waitDuration = java.time.Duration.between(queue.getExpectedTime(), queue.getActualEndTime()).toMinutes();
            queue.setWaitDuration((int) waitDuration);
        }
        queueMapper.updateById(queue);

        PmsAppointment appointment = appointmentMapper.selectById(queue.getAppointmentId());
        if (appointment != null) {
            appointment.setStatus("completed");
            appointment.setCompletedAt(LocalDateTime.now());
            appointmentMapper.updateById(appointment);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void skipQueue(Integer merchantId, Integer queueId, String reason) {
        PmsAppointmentQueue queue = queueMapper.selectById(queueId);
        if (queue == null || !queue.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("排队记录不存在");
        }

        log.info("商家 {} 跳过排队 {}: {}", merchantId, queue.getQueueNumber(), reason);
    }

    private QueueInfoVO convertToVO(PmsAppointmentQueue queue) {
        QueueInfoVO vo = new QueueInfoVO();
        vo.setAppointmentId(queue.getAppointmentId());
        vo.setQueueNumber(queue.getQueueNumber());
        vo.setExpectedTime(queue.getExpectedTime());
        vo.setActualStartTime(queue.getActualStartTime());
        vo.setActualEndTime(queue.getActualEndTime());
        vo.setWaitDuration(queue.getWaitDuration());
        vo.setStatus(queue.getStatus());

        PmsAppointment appointment = appointmentMapper.selectById(queue.getAppointmentId());
        if (appointment != null) {
            vo.setCustomerName(appointment.getUsername());
            vo.setPetName(appointment.getPetName());
            vo.setServiceItemName(appointment.getServiceItemName());
            vo.setTechnicianName(appointment.getTechnicianName());
        }

        return vo;
    }
}
