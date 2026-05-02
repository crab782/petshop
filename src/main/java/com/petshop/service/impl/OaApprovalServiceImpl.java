package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.OaApprovalDTO;
import com.petshop.dto.OaApprovalRequest;
import com.petshop.entity.OaApproval;
import com.petshop.entity.OaApprovalNode;
import com.petshop.entity.OaApprovalRecord;
import com.petshop.entity.OaReminder;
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
    public Long createApproval(OaApprovalRequest request, Long merchantId, Long userId) {
        OaApproval approval = new OaApproval();
        BeanUtils.copyProperties(request, approval);
        approval.setMerchantId(merchantId);
        approval.setCreatorId(userId);
        approval.setStatus("pending");
        approval.setCurrentNode(1);
        
        save(approval);
        
        if (request.getNodes() != null && !request.getNodes().isEmpty()) {
            for (int i = 0; i < request.getNodes().size(); i++) {
                OaApprovalNode node = new OaApprovalNode();
                node.setApprovalId(approval.getId());
                node.setNodeOrder(i + 1);
                node.setNodeType(request.getNodes().get(i).getNodeType());
                node.setNodeApprover(request.getNodes().get(i).getNodeApprover());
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
    @CacheEvict(value = "approval", key = "'detail:' + #approvalId")
    public boolean approve(Long approvalId, Long userId, String comment) {
        approvalLock.lock();
        try {
            OaApproval approval = getById(approvalId);
            if (approval == null) {
                throw new BusinessException("审批不存在");
            }
            if (!"pending".equals(approval.getStatus())) {
                throw new BusinessException("审批已完成或已取消");
            }
            
            OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approvalId);
            if (currentNode == null) {
                approval.setStatus("approved");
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
            
            OaApprovalNode nextNodeObj = approvalNodeMapper.findByApprovalId(approvalId).stream()
                .filter(n -> n.getNodeOrder() == nextNode)
                .findFirst()
                .orElse(null);
            
            if (nextNodeObj == null) {
                approval.setStatus("approved");
                approval.setEndTime(LocalDateTime.now());
            }
            
            updateById(approval);
            return true;
        } finally {
            approvalLock.unlock();
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean reject(Long approvalId, Long userId, String reason) {
        approvalLock.lock();
        try {
            OaApproval approval = getById(approvalId);
            if (approval == null) {
                throw new BusinessException("审批不存在");
            }
            if (!"pending".equals(approval.getStatus())) {
                throw new BusinessException("审批已完成或已取消");
            }
            
            OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approvalId);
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
            
            approval.setStatus("rejected");
            approval.setEndTime(LocalDateTime.now());
            updateById(approval);
            return true;
        } finally {
            approvalLock.unlock();
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean withdraw(Long approvalId, Long userId) {
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            throw new BusinessException("审批不存在");
        }
        if (!userId.equals(approval.getCreatorId())) {
            throw new BusinessException("只有创建人可以撤回审批");
        }
        if (!"pending".equals(approval.getStatus())) {
            throw new BusinessException("审批已完成或已取消，无法撤回");
        }
        
        approval.setStatus("withdrawn");
        approval.setEndTime(LocalDateTime.now());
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
    public List<OaApprovalDTO> getMyApprovals(Long merchantId, Long userId, String status) {
        LambdaQueryWrapper<OaApproval> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaApproval::getMerchantId, merchantId);
        wrapper.eq(OaApproval::getCreatorId, userId);
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OaApproval::getStatus, status);
        }
        wrapper.orderByDesc(OaApproval::getCreatedAt);
        
        List<OaApproval> approvals = list(wrapper);
        List<OaApprovalDTO> result = new ArrayList<>();
        
        for (OaApproval approval : approvals) {
            OaApprovalDTO dto = new OaApprovalDTO();
            BeanUtils.copyProperties(approval, dto);
            
            List<OaApprovalNode> nodes = approvalNodeMapper.findByApprovalId(approval.getId());
            List<com.petshop.dto.OaApprovalNodeDTO> nodeDTOs = new ArrayList<>();
            for (OaApprovalNode node : nodes) {
                com.petshop.dto.OaApprovalNodeDTO nodeDTO = new com.petshop.dto.OaApprovalNodeDTO();
                BeanUtils.copyProperties(node, nodeDTO);
                nodeDTOs.add(nodeDTO);
            }
            dto.setNodes(nodeDTOs);
            
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public List<OaApprovalDTO> getPendingApprovals(Long merchantId, Long userId) {
        List<OaApproval> approvals = baseMapper.findPendingForUser(userId);
        List<OaApprovalDTO> result = new ArrayList<>();
        
        for (OaApproval approval : approvals) {
            if (approval.getMerchantId().equals(merchantId)) {
                OaApprovalDTO dto = new OaApprovalDTO();
                BeanUtils.copyProperties(approval, dto);
                
                List<OaApprovalNode> nodes = approvalNodeMapper.findByApprovalId(approval.getId());
                List<com.petshop.dto.OaApprovalNodeDTO> nodeDTOs = new ArrayList<>();
                for (OaApprovalNode node : nodes) {
                    com.petshop.dto.OaApprovalNodeDTO nodeDTO = new com.petshop.dto.OaApprovalNodeDTO();
                    BeanUtils.copyProperties(node, nodeDTO);
                    nodeDTOs.add(nodeDTO);
                }
                dto.setNodes(nodeDTOs);
                
                result.add(dto);
            }
        }
        
        return result;
    }

    @Override
    @Cacheable(value = "approval", key = "'detail:' + #approvalId", unless = "#result == null")
    public OaApprovalDTO getApprovalDetail(Long approvalId, Long userId) {
        log.debug("从数据库加载审批详情：approvalId={}", approvalId);
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            throw new BusinessException("审批不存在");
        }
        
        OaApprovalDTO dto = new OaApprovalDTO();
        BeanUtils.copyProperties(approval, dto);
        
        List<OaApprovalNode> nodes = approvalNodeMapper.findByApprovalId(approvalId);
        List<com.petshop.dto.OaApprovalNodeDTO> nodeDTOs = new ArrayList<>();
        for (OaApprovalNode node : nodes) {
            com.petshop.dto.OaApprovalNodeDTO nodeDTO = new com.petshop.dto.OaApprovalNodeDTO();
            BeanUtils.copyProperties(node, nodeDTO);
            nodeDTOs.add(nodeDTO);
        }
        dto.setNodes(nodeDTOs);
        
        List<OaApprovalRecord> records = approvalRecordMapper.findByApprovalId(approvalId);
        List<com.petshop.dto.OaApprovalRecordDTO> recordDTOs = new ArrayList<>();
        for (OaApprovalRecord record : records) {
            com.petshop.dto.OaApprovalRecordDTO recordDTO = new com.petshop.dto.OaApprovalRecordDTO();
            BeanUtils.copyProperties(record, recordDTO);
            recordDTOs.add(recordDTO);
        }
        dto.setRecords(recordDTOs);
        
        return dto;
    }

    @Override
    public int getPendingCount(Long merchantId, Long userId) {
        return baseMapper.countPendingApprovals(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateReminders() {
        List<OaApproval> pendingApprovals = list(new LambdaQueryWrapper<OaApproval>()
            .eq(OaApproval::getStatus, "pending"));
        
        for (OaApproval approval : pendingApprovals) {
            OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approval.getId());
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
}
