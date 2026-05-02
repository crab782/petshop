package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.oa.*;
import com.petshop.entity.OaApproval;
import com.petshop.entity.OaApprovalNode;
import com.petshop.entity.OaApprovalRecord;
import com.petshop.entity.OaReminder;
import com.petshop.enums.ApprovalStatus;
import com.petshop.enums.ApprovalType;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaApprovalMapper;
import com.petshop.mapper.OaApprovalNodeMapper;
import com.petshop.mapper.OaApprovalRecordMapper;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.service.OaApprovalService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.locks.ReentrantLock;

@Slf4j
@Service
public class OaApprovalServiceImpl extends ServiceImpl<OaApprovalMapper, OaApproval> implements OaApprovalService {

    private final OaApprovalNodeMapper approvalNodeMapper;
    private final OaApprovalRecordMapper approvalRecordMapper;
    private final OaReminderMapper reminderMapper;

    private final ReentrantLock approvalLock = new ReentrantLock();

    public OaApprovalServiceImpl(OaApprovalNodeMapper approvalNodeMapper, 
                                  OaApprovalRecordMapper approvalRecordMapper,
                                  OaReminderMapper reminderMapper) {
        this.approvalNodeMapper = approvalNodeMapper;
        this.approvalRecordMapper = approvalRecordMapper;
        this.reminderMapper = reminderMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createApproval(CreateApprovalRequest request, Integer merchantId, Integer userId) {
        OaApproval approval = new OaApproval();
        approval.setType(request.getType());
        approval.setReason(request.getReason());
        approval.setDepartment(request.getDepartment());
        approval.setAttachmentUrls(request.getAttachmentUrls() != null ? String.join(",", request.getAttachmentUrls()) : null);
        approval.setUrgencyLevel(request.getUrgencyLevel());
        approval.setRemark(request.getRemark());
        approval.setMerchantId(merchantId);
        approval.setCreatorId(userId);
        approval.setApplicantId(userId);
        approval.setStatus(ApprovalStatus.PENDING);
        approval.setCurrentNode(1);
        approval.setCurrentNodeId(null);
        
        save(approval);
        
        if (request.getNodes() != null && !request.getNodes().isEmpty()) {
            for (int i = 0; i < request.getNodes().size(); i++) {
                CreateApprovalRequest.ApprovalNodeRequest nodeRequest = request.getNodes().get(i);
                OaApprovalNode node = new OaApprovalNode();
                node.setApprovalId(approval.getId());
                node.setNodeOrder(i + 1);
                node.setNodeApprover(nodeRequest.getApproverId());
                node.setNodeStatus("pending");
                approvalNodeMapper.insert(node);
            }
        }
        
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(approval.getId());
        record.setNodeId(null);
        record.setAction("create");
        record.setOperatorId(userId);
        record.setComment("创建审批");
        approvalRecordMapper.insert(record);
        
        return approval.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createApproval(CreateApprovalRequest request, Integer userId) {
        return createApproval(request, null, userId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(value = "approval", key = "'detail:' + #approvalId")
    public boolean approve(Integer approvalId, Integer userId, String comment) {
        approvalLock.lock();
        try {
            OaApproval approval = getById(approvalId);
            if (approval == null) {
                throw new BusinessException("审批不存在");
            }
            if (!ApprovalStatus.PENDING.equals(approval.getStatus())) {
                throw new BusinessException("审批已完成或已取消");
            }
            
            OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approvalId.longValue());
            if (currentNode == null) {
                approval.setStatus(ApprovalStatus.APPROVED);
                updateById(approval);
                return true;
            }
            
            if (!userId.equals(currentNode.getNodeApprover())) {
                throw new BusinessException("您不是当前节点的审批人");
            }
            
            currentNode.setNodeStatus("approved");
            currentNode.setApproveTime(LocalDateTime.now());
            approvalNodeMapper.updateById(currentNode);
            
            OaApprovalRecord record = new OaApprovalRecord();
            record.setApprovalId(approvalId);
            record.setNodeId(currentNode.getId());
            record.setAction("approve");
            record.setOperatorId(userId);
            record.setComment(comment);
            approvalRecordMapper.insert(record);
            
            int nextNode = approval.getCurrentNode() + 1;
            approval.setCurrentNode(nextNode);
            
            OaApprovalNode nextNodeObj = approvalNodeMapper.findByApprovalId(approvalId.longValue()).stream()
                .filter(n -> n.getNodeOrder() == nextNode)
                .findFirst()
                .orElse(null);
            
            if (nextNodeObj == null) {
                approval.setStatus(ApprovalStatus.APPROVED);
                approval.setFinishedAt(LocalDateTime.now());
            }
            
            updateById(approval);
            return true;
        } finally {
            approvalLock.unlock();
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean reject(Integer approvalId, Integer userId, String reason) {
        approvalLock.lock();
        try {
            OaApproval approval = getById(approvalId);
            if (approval == null) {
                throw new BusinessException("审批不存在");
            }
            if (!ApprovalStatus.PENDING.equals(approval.getStatus())) {
                throw new BusinessException("审批已完成或已取消");
            }
            
            OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approvalId.longValue());
            if (currentNode != null && !userId.equals(currentNode.getNodeApprover())) {
                throw new BusinessException("您不是当前节点的审批人");
            }
            
            if (currentNode != null) {
                currentNode.setNodeStatus("rejected");
                approvalNodeMapper.updateById(currentNode);
                
                OaApprovalRecord record = new OaApprovalRecord();
                record.setApprovalId(approvalId);
                record.setNodeId(currentNode.getId());
                record.setAction("reject");
                record.setOperatorId(userId);
                record.setComment(reason);
                approvalRecordMapper.insert(record);
            }
            
            approval.setStatus(ApprovalStatus.REJECTED);
            approval.setFinishedAt(LocalDateTime.now());
            updateById(approval);
            return true;
        } finally {
            approvalLock.unlock();
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean withdraw(Integer approvalId, Integer userId) {
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            throw new BusinessException("审批不存在");
        }
        if (!userId.equals(approval.getCreatorId())) {
            throw new BusinessException("只有创建人可以撤回审批");
        }
        if (!ApprovalStatus.PENDING.equals(approval.getStatus())) {
            throw new BusinessException("审批已完成或已取消，无法撤回");
        }
        
        approval.setStatus(ApprovalStatus.WITHDRAWN);
        approval.setFinishedAt(LocalDateTime.now());
        updateById(approval);
        
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(approvalId);
        record.setAction("withdraw");
        record.setOperatorId(userId);
        record.setComment("撤回审批");
        approvalRecordMapper.insert(record);
        
        return true;
    }

    @Override
    public List<ApprovalDTO> getMyApprovals(Integer merchantId, Integer userId, String status) {
        LambdaQueryWrapper<OaApproval> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaApproval::getMerchantId, merchantId);
        wrapper.eq(OaApproval::getCreatorId, userId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OaApproval::getStatus, ApprovalStatus.valueOf(status));
        }
        wrapper.orderByDesc(OaApproval::getCreatedAt);
        
        List<OaApproval> approvals = list(wrapper);
        List<ApprovalDTO> result = new ArrayList<>();
        
        for (OaApproval approval : approvals) {
            ApprovalDTO dto = convertToDTO(approval);
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public List<ApprovalDTO> getPendingApprovals(Integer merchantId, Integer userId) {
        List<OaApproval> approvals = baseMapper.findPendingForUser(userId.longValue());
        List<ApprovalDTO> result = new ArrayList<>();
        
        for (OaApproval approval : approvals) {
            if (approval.getMerchantId().equals(merchantId)) {
                result.add(convertToDTO(approval));
            }
        }
        
        return result;
    }

    @Override
    @Cacheable(value = "approval", key = "'detail:' + #approvalId", unless = "#result == null")
    public ApprovalDTO getApprovalDetail(Integer approvalId, Integer userId) {
        log.debug("从数据库加载审批详情：approvalId={}", approvalId);
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            throw new BusinessException("审批不存在");
        }
        
        ApprovalDTO dto = convertToDTO(approval);
        
        List<OaApprovalNode> nodes = approvalNodeMapper.findByApprovalId(approvalId.longValue());
        List<ApprovalNodeDTO> nodeDTOs = new ArrayList<>();
        for (OaApprovalNode node : nodes) {
            ApprovalNodeDTO nodeDTO = new ApprovalNodeDTO();
            BeanUtils.copyProperties(node, nodeDTO);
            nodeDTOs.add(nodeDTO);
        }
        dto.setNodes(nodeDTOs);
        
        List<OaApprovalRecord> records = approvalRecordMapper.findByApprovalId(approvalId.longValue());
        List<ApprovalRecordDTO> recordDTOs = new ArrayList<>();
        for (OaApprovalRecord record : records) {
            ApprovalRecordDTO recordDTO = new ApprovalRecordDTO();
            BeanUtils.copyProperties(record, recordDTO);
            recordDTOs.add(recordDTO);
        }
        dto.setRecords(recordDTOs);
        
        return dto;
    }

    @Override
    public int getPendingCount(Integer merchantId, Integer userId) {
        return baseMapper.countPendingApprovals(merchantId.longValue());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateReminders() {
        List<OaApproval> pendingApprovals = list(new LambdaQueryWrapper<OaApproval>()
            .eq(OaApproval::getStatus, ApprovalStatus.PENDING));
        
        for (OaApproval approval : pendingApprovals) {
            OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approval.getId().longValue());
            if (currentNode != null && currentNode.getNodeApprover() != null) {
                OaReminder reminder = new OaReminder();
                reminder.setUserId(currentNode.getNodeApprover());
                reminder.setReminderType("approval");
                reminder.setTitle("待审批提醒");
                reminder.setContent("您有一个待审批的" + approval.getTitle());
                reminder.setRelatedId(approval.getId());
                reminder.setIsRead(false);
                reminderMapper.insert(reminder);
            }
        }
    }

    @Override
    public List<ApprovalDTO> getApprovals(String status, String type, Integer startTime, Integer endTime) {
        LambdaQueryWrapper<OaApproval> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OaApproval::getStatus, ApprovalStatus.valueOf(status));
        }
        if (type != null && !type.isEmpty()) {
            wrapper.eq(OaApproval::getType, ApprovalType.valueOf(type));
        }
        wrapper.orderByDesc(OaApproval::getCreatedAt);
        
        List<OaApproval> approvals = list(wrapper);
        List<ApprovalDTO> result = new ArrayList<>();
        for (OaApproval approval : approvals) {
            result.add(convertToDTO(approval));
        }
        return result;
    }

    private ApprovalDTO convertToDTO(OaApproval approval) {
        ApprovalDTO dto = new ApprovalDTO();
        BeanUtils.copyProperties(approval, dto);
        
        List<OaApprovalNode> nodes = approvalNodeMapper.findByApprovalId(approval.getId().longValue());
        List<ApprovalNodeDTO> nodeDTOs = new ArrayList<>();
        for (OaApprovalNode node : nodes) {
            ApprovalNodeDTO nodeDTO = new ApprovalNodeDTO();
            BeanUtils.copyProperties(node, nodeDTO);
            nodeDTOs.add(nodeDTO);
        }
        dto.setNodes(nodeDTOs);
        
        return dto;
    }
}