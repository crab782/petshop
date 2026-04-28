package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ComplaintEscalationRequest;
import com.petshop.entity.cs.Complaint;
import com.petshop.entity.cs.ComplaintEscalation;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.cs.ComplaintEscalationMapper;
import com.petshop.mapper.cs.ComplaintMapper;
import com.petshop.service.ComplaintEscalationService;
import com.petshop.service.NotificationService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class ComplaintEscalationServiceImpl extends ServiceImpl<ComplaintEscalationMapper, ComplaintEscalation> implements ComplaintEscalationService {

    private static final Logger logger = LoggerFactory.getLogger(ComplaintEscalationServiceImpl.class);

    private static final int MAX_ESCALATION_LEVEL = 3;
    private static final int AUTO_ESCALATION_THRESHOLD = 3;

    @Autowired
    private ComplaintMapper complaintMapper;

    @Autowired
    private NotificationService notificationService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ComplaintEscalation checkAndEscalate(Long complaintId) {
        Complaint complaint = complaintMapper.selectById(complaintId);
        if (complaint == null) {
            throw new BusinessException("投诉不存在");
        }

        if ("resolved".equals(complaint.getStatus()) || "closed".equals(complaint.getStatus())) {
            logger.info("投诉已解决或关闭，无需升级: complaintId={}", complaintId);
            return null;
        }

        int escalationCount = getEscalationCount(complaintId);
        if (escalationCount >= AUTO_ESCALATION_THRESHOLD) {
            logger.info("投诉已达到自动升级阈值: complaintId={}, escalationCount={}", complaintId, escalationCount);
            return escalateComplaint(complaintId, "系统自动升级：投诉多次未解决");
        }

        return null;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ComplaintEscalation escalateComplaint(Long complaintId, String reason) {
        Complaint complaint = complaintMapper.selectById(complaintId);
        if (complaint == null) {
            throw new BusinessException("投诉不存在");
        }

        if ("resolved".equals(complaint.getStatus()) || "closed".equals(complaint.getStatus())) {
            throw new BusinessException("已解决或关闭的投诉不能升级");
        }

        Integer currentLevel = complaint.getEscalationLevel();
        if (currentLevel == null) {
            currentLevel = 0;
        }

        if (currentLevel >= MAX_ESCALATION_LEVEL) {
            throw new BusinessException("投诉已达到最高升级级别");
        }

        ComplaintEscalation escalation = new ComplaintEscalation();
        escalation.setEscalationNo(generateEscalationNo());
        escalation.setComplaintId(complaintId);
        escalation.setFromLevel(currentLevel);
        escalation.setToLevel(currentLevel + 1);
        escalation.setFromHandlerId(complaint.getHandlerId());
        escalation.setFromHandlerName(complaint.getHandlerName());
        escalation.setEscalationType("auto".equals(reason) ? "auto" : "manual");
        escalation.setEscalationReason(reason);
        escalation.setStatus("pending");
        escalation.setSlaDeadline(calculateSlaDeadline(currentLevel + 1));
        escalation.setIsTimeout(false);
        escalation.setNotifySent(false);
        escalation.setCreatedAt(LocalDateTime.now());
        escalation.setUpdatedAt(LocalDateTime.now());

        save(escalation);

        complaint.setIsEscalated(true);
        complaint.setEscalationLevel(currentLevel + 1);
        complaint.setUpdatedAt(LocalDateTime.now());
        complaintMapper.updateById(complaint);

        notifyEscalation(escalation.getId());

        logger.info("投诉升级成功: complaintId={}, escalationId={}, fromLevel={}, toLevel={}",
                complaintId, escalation.getId(), currentLevel, currentLevel + 1);

        return escalation;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ComplaintEscalation escalateComplaint(ComplaintEscalationRequest request) {
        Complaint complaint = complaintMapper.selectById(request.getComplaintId());
        if (complaint == null) {
            throw new BusinessException("投诉不存在");
        }

        if ("resolved".equals(complaint.getStatus()) || "closed".equals(complaint.getStatus())) {
            throw new BusinessException("已解决或关闭的投诉不能升级");
        }

        Integer currentLevel = complaint.getEscalationLevel();
        if (currentLevel == null) {
            currentLevel = 0;
        }

        if (currentLevel >= MAX_ESCALATION_LEVEL) {
            throw new BusinessException("投诉已达到最高升级级别");
        }

        ComplaintEscalation escalation = new ComplaintEscalation();
        escalation.setEscalationNo(generateEscalationNo());
        escalation.setComplaintId(request.getComplaintId());
        escalation.setFromLevel(currentLevel);
        escalation.setToLevel(currentLevel + 1);
        escalation.setFromHandlerId(complaint.getHandlerId());
        escalation.setFromHandlerName(complaint.getHandlerName());
        escalation.setToHandlerId(request.getToHandlerId());
        escalation.setToHandlerName(request.getToHandlerName());
        escalation.setEscalationType(request.getEscalationType() != null ? request.getEscalationType() : "manual");
        escalation.setEscalationReason(request.getEscalationReason());
        escalation.setEscalationDescription(request.getEscalationDescription());
        escalation.setStatus("pending");
        escalation.setSlaDeadline(calculateSlaDeadline(currentLevel + 1));
        escalation.setIsTimeout(false);
        escalation.setNotifySent(false);
        escalation.setCreatedAt(LocalDateTime.now());
        escalation.setUpdatedAt(LocalDateTime.now());

        save(escalation);

        complaint.setIsEscalated(true);
        complaint.setEscalationLevel(currentLevel + 1);
        if (request.getToHandlerId() != null) {
            complaint.setHandlerId(request.getToHandlerId());
            complaint.setHandlerName(request.getToHandlerName());
        }
        complaint.setUpdatedAt(LocalDateTime.now());
        complaintMapper.updateById(complaint);

        notifyEscalation(escalation.getId());

        logger.info("投诉手动升级成功: complaintId={}, escalationId={}, fromLevel={}, toLevel={}",
                request.getComplaintId(), escalation.getId(), currentLevel, currentLevel + 1);

        return escalation;
    }

    @Override
    public void notifyEscalation(Long escalationId) {
        ComplaintEscalation escalation = getById(escalationId);
        if (escalation == null) {
            logger.warn("升级记录不存在: escalationId={}", escalationId);
            return;
        }

        Complaint complaint = complaintMapper.selectById(escalation.getComplaintId());
        if (complaint == null) {
            logger.warn("投诉不存在: complaintId={}", escalation.getComplaintId());
            return;
        }

        try {
            String title = "投诉升级通知";
            String content = String.format(
                    "投诉编号：%s 已升级至第%d级处理\n" +
                    "升级原因：%s\n" +
                    "请及时处理，SLA截止时间：%s",
                    complaint.getComplaintNo(),
                    escalation.getToLevel(),
                    escalation.getEscalationReason(),
                    escalation.getSlaDeadline() != null ?
                            escalation.getSlaDeadline().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) : "未设置"
            );

            if (escalation.getToHandlerId() != null) {
                notificationService.sendNotification(escalation.getToHandlerId().longValue(), title, content, "escalation");
            }

            escalation.setNotifySent(true);
            escalation.setNotifyTime(LocalDateTime.now());
            escalation.setUpdatedAt(LocalDateTime.now());
            updateById(escalation);

            logger.info("升级通知发送成功: escalationId={}", escalationId);
        } catch (Exception e) {
            logger.error("发送升级通知失败: escalationId={}, error={}", escalationId, e.getMessage(), e);
        }
    }

    @Override
    public List<ComplaintEscalation> getEscalationsByStatus(String status) {
        LambdaQueryWrapper<ComplaintEscalation> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(ComplaintEscalation::getStatus, status)
                .orderByDesc(ComplaintEscalation::getCreatedAt);
        return list(queryWrapper);
    }

    @Override
    public List<ComplaintEscalation> getEscalationsByComplaint(Long complaintId) {
        return baseMapper.selectByComplaint(complaintId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean approveEscalation(Long escalationId, Integer approverId, String approverName, boolean approved, String comment) {
        ComplaintEscalation escalation = getById(escalationId);
        if (escalation == null) {
            throw new BusinessException("升级记录不存在");
        }

        if (!"pending".equals(escalation.getStatus())) {
            throw new BusinessException("该升级记录已处理");
        }

        escalation.setApproveTime(LocalDateTime.now());
        escalation.setApproverId(approverId);
        escalation.setApproverName(approverName);
        escalation.setApproveResult(approved ? "approved" : "rejected");
        escalation.setApproveComment(comment);
        escalation.setStatus(approved ? "approved" : "rejected");
        escalation.setUpdatedAt(LocalDateTime.now());

        return updateById(escalation);
    }

    @Override
    public int getEscalationCount(Long complaintId) {
        Long count = baseMapper.countByComplaint(complaintId);
        return count != null ? count.intValue() : 0;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void checkTimeout() {
        LambdaQueryWrapper<ComplaintEscalation> queryWrapper = new LambdaQueryWrapper<>();
        queryWrapper.eq(ComplaintEscalation::getStatus, "pending")
                .eq(ComplaintEscalation::getIsTimeout, false)
                .lt(ComplaintEscalation::getSlaDeadline, LocalDateTime.now());

        List<ComplaintEscalation> timeoutEscalations = list(queryWrapper);

        for (ComplaintEscalation escalation : timeoutEscalations) {
            escalation.setIsTimeout(true);
            escalation.setTimeoutDuration(calculateTimeoutMinutes(escalation.getSlaDeadline()));
            escalation.setUpdatedAt(LocalDateTime.now());
            updateById(escalation);

            try {
                String title = "投诉升级超时警告";
                String content = String.format("升级编号：%s 已超时，请立即处理！", escalation.getEscalationNo());
                if (escalation.getToHandlerId() != null) {
                    notificationService.sendNotification(escalation.getToHandlerId().longValue(), title, content, "escalation_timeout");
                }
            } catch (Exception e) {
                logger.error("发送超时通知失败: escalationId={}", escalation.getId(), e);
            }

            logger.warn("投诉升级超时: escalationId={}, complaintId={}", escalation.getId(), escalation.getComplaintId());
        }
    }

    private String generateEscalationNo() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String uuid = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "ESC" + timestamp + uuid;
    }

    private LocalDateTime calculateSlaDeadline(Integer level) {
        int hours = switch (level) {
            case 1 -> 24;
            case 2 -> 12;
            case 3 -> 4;
            default -> 24;
        };
        return LocalDateTime.now().plusHours(hours);
    }

    private Integer calculateTimeoutMinutes(LocalDateTime slaDeadline) {
        if (slaDeadline == null) {
            return 0;
        }
        long minutes = java.time.Duration.between(slaDeadline, LocalDateTime.now()).toMinutes();
        return (int) Math.max(0, minutes);
    }
}
