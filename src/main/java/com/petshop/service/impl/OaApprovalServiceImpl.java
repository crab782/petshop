package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.oa.ApprovalDTO;
import com.petshop.dto.oa.ApprovalNodeDTO;
import com.petshop.dto.oa.ApprovalRecordDTO;
import com.petshop.dto.oa.CreateApprovalRequest;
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
import com.petshop.util.CacheLock;
import com.petshop.util.CacheUtil;
import org.springframework.beans.BeanUtils;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class OaApprovalServiceImpl extends ServiceImpl<OaApprovalMapper, OaApproval> implements OaApprovalService {

    private final OaApprovalNodeMapper approvalNodeMapper;
    private final OaApprovalRecordMapper approvalRecordMapper;
    private final OaReminderMapper reminderMapper;
    private final CacheUtil cacheUtil;
    private final CacheLock cacheLock;

    public OaApprovalServiceImpl(OaApprovalNodeMapper approvalNodeMapper, 
                                  OaApprovalRecordMapper approvalRecordMapper,
                                  OaReminderMapper reminderMapper,
                                  CacheUtil cacheUtil,
                                  CacheLock cacheLock) {
        this.approvalNodeMapper = approvalNodeMapper;
        this.approvalRecordMapper = approvalRecordMapper;
        this.reminderMapper = reminderMapper;
        this.cacheUtil = cacheUtil;
        this.cacheLock = cacheLock;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createApproval(CreateApprovalRequest request, Integer merchantId, Integer userId) {
        OaApproval approval = new OaApproval();
        approval.setMerchantId(merchantId.longValue());
        approval.setCreatorId(userId.longValue());
        approval.setType(request.getType());
        approval.setReason(request.getReason());
        approval.setDepartment(request.getDepartment());
        approval.setUrgencyLevel(request.getUrgencyLevel());
        approval.setRemark(request.getRemark());
        approval.setStatus("pending");
        approval.setCurrentNode(1);
        approval.setCreatedAt(LocalDateTime.now());
        
        save(approval);
        
        if (request.getNodes() != null && !request.getNodes().isEmpty()) {
            for (int i = 0; i < request.getNodes().size(); i++) {
                CreateApprovalRequest.ApprovalNodeRequest nodeRequest = request.getNodes().get(i);
                OaApprovalNode node = new OaApprovalNode();
                node.setApprovalId(approval.getId());
                node.setNodeOrder(i + 1);
                node.setNodeName(nodeRequest.getNodeName());
                node.setApproverId(nodeRequest.getApproverId());
                node.setApproverRole(nodeRequest.getApproverRole());
                node.setNodeStatus("pending");
                node.setCreatedAt(LocalDateTime.now());
                approvalNodeMapper.insert(node);
            }
        }
        
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(approval.getId());
        record.setNodeId(null);
        record.setAction("create");
        record.setOperatorId(userId.longValue());
        record.setComment("创建审批");
        record.setCreatedAt(LocalDateTime.now());
        approvalRecordMapper.insert(record);
        
        return approval.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    @CacheEvict(value = "approval", key = "'detail:' + #approvalId")
    public boolean approve(Integer approvalId, Integer userId, String comment) {
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            throw new BusinessException("审批不存在");
        }
        if (!"pending".equals(approval.getStatus())) {
            throw new BusinessException("审批已完成或已取消");
        }
        
        OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approvalId.longValue());
        if (currentNode == null) {
            approval.setStatus("approved");
            updateById(approval);
            return true;
        }
        
        if (currentNode.getNodeApprover() != null && !userId.equals(currentNode.getNodeApprover().intValue())) {
            throw new BusinessException("您不是当前节点的审批人");
        }
        
        currentNode.setNodeStatus("approved");
        currentNode.setApproveTime(LocalDateTime.now());
        approvalNodeMapper.updateById(currentNode);
        
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(approvalId);
        record.setNodeId(currentNode.getId());
        record.setAction("approve");
        record.setOperatorId(userId.longValue());
        record.setComment(comment);
        record.setCreatedAt(LocalDateTime.now());
        approvalRecordMapper.insert(record);
        
        int nextNode = approval.getCurrentNode() + 1;
        approval.setCurrentNode(nextNode);
        
        OaApprovalNode nextNodeObj = approvalNodeMapper.findByApprovalId(approvalId.longValue()).stream()
            .filter(n -> n.getNodeOrder() == nextNode)
            .findFirst()
            .orElse(null);
        
        if (nextNodeObj == null) {
            approval.setStatus("approved");
            approval.setEndTime(LocalDateTime.now());
        }
        
        updateById(approval);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean reject(Integer approvalId, Integer userId, String reason) {
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            throw new BusinessException("审批不存在");
        }
        if (!"pending".equals(approval.getStatus())) {
            throw new BusinessException("审批已完成或已取消");
        }
        
        OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approvalId.longValue());
        if (currentNode != null && currentNode.getNodeApprover() != null && !userId.equals(currentNode.getNodeApprover().intValue())) {
            throw new BusinessException("您不是当前节点的审批人");
        }
        
        if (currentNode != null) {
            currentNode.setNodeStatus("rejected");
            approvalNodeMapper.updateById(currentNode);
            
            OaApprovalRecord record = new OaApprovalRecord();
            record.setApprovalId(approvalId);
            record.setNodeId(currentNode.getId());
            record.setAction("reject");
            record.setOperatorId(userId.longValue());
            record.setComment(reason);
            record.setCreatedAt(LocalDateTime.now());
            approvalRecordMapper.insert(record);
        }
        
        approval.setStatus("rejected");
        approval.setEndTime(LocalDateTime.now());
        updateById(approval);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean withdraw(Integer approvalId, Integer userId) {
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            throw new BusinessException("审批不存在");
        }
        if (!userId.equals(approval.getCreatorId().intValue())) {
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
        record.setOperatorId(userId.longValue());
        record.setComment("撤回审批");
        record.setCreatedAt(LocalDateTime.now());
        approvalRecordMapper.insert(record);
        
        return true;
    }

    @Override
    public List<ApprovalDTO> getMyApprovals(Integer merchantId, Integer userId, String status) {
        LambdaQueryWrapper<OaApproval> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaApproval::getMerchantId, merchantId.longValue());
        wrapper.eq(OaApproval::getCreatorId, userId.longValue());
        if (status != null && !status.isEmpty()) {
            wrapper.eq(OaApproval::getStatus, status);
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
            if (approval.getMerchantId().equals(merchantId.longValue())) {
                ApprovalDTO dto = convertToDTO(approval);
                result.add(dto);
            }
        }
        
        return result;
    }

    @Override
    @Cacheable(value = "approval", key = "'detail:' + #approvalId", unless = "#result == null")
    public ApprovalDTO getApprovalDetail(Integer approvalId, Integer userId) {
        OaApproval approval = getById(approvalId);
        if (approval == null) {
            cacheUtil.setNullCache("approval:detail:" + approvalId, 5, TimeUnit.MINUTES);
            throw new BusinessException("审批不存在");
        }
        
        return convertToDTO(approval);
    }

    @Override
    public int getPendingCount(Integer merchantId, Integer userId) {
        return baseMapper.countPendingApprovals(merchantId.longValue());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateReminders() {
        List<OaApproval> pendingApprovals = list(new LambdaQueryWrapper<OaApproval>()
            .eq(OaApproval::getStatus, "pending"));
        
        for (OaApproval approval : pendingApprovals) {
            OaApprovalNode currentNode = approvalNodeMapper.findCurrentNode(approval.getId().longValue());
            if (currentNode != null && currentNode.getNodeApprover() != null) {
                OaReminder reminder = new OaReminder();
                reminder.setUserId(currentNode.getNodeApprover());
                reminder.setReminderType("approval");
                reminder.setTitle("待审批提醒");
                reminder.setContent("您有一个待审批的" + (approval.getTitle() != null ? approval.getTitle() : "审批单"));
                reminder.setRelatedId(approval.getId().longValue());
                reminder.setIsRead(false);
                reminder.setCreatedAt(LocalDateTime.now());
                reminderMapper.insert(reminder);
            }
        }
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
        
        List<OaApprovalRecord> records = approvalRecordMapper.findByApprovalId(approval.getId().longValue());
        List<ApprovalRecordDTO> recordDTOs = new ArrayList<>();
        for (OaApprovalRecord record : records) {
            ApprovalRecordDTO recordDTO = new ApprovalRecordDTO();
            BeanUtils.copyProperties(record, recordDTO);
            recordDTOs.add(recordDTO);
        }
        dto.setRecords(recordDTOs);
        
        return dto;
    }
}
