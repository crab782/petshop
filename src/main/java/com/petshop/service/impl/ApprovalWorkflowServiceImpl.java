package com.petshop.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.ApprovalActionRequest;
import com.petshop.dto.ApprovalWorkflowRequest;
import com.petshop.entity.ApprovalHistory;
import com.petshop.entity.ApprovalWorkflow;
import com.petshop.enums.ApprovalStatus;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.ApprovalHistoryMapper;
import com.petshop.mapper.ApprovalWorkflowMapper;
import com.petshop.service.ApprovalWorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class ApprovalWorkflowServiceImpl extends ServiceImpl<ApprovalWorkflowMapper, ApprovalWorkflow> implements ApprovalWorkflowService {

    @Autowired
    private ApprovalHistoryMapper approvalHistoryMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApprovalWorkflow createWorkflow(ApprovalWorkflowRequest request) {
        ApprovalWorkflow workflow = new ApprovalWorkflow();
        workflow.setWorkflowNo(generateWorkflowNo());
        workflow.setType(request.getType());
        workflow.setTitle(request.getTitle());
        workflow.setApplicantId(request.getApplicantId());
        workflow.setApplicantName(request.getApplicantName());
        workflow.setDepartment(request.getDepartment());
        workflow.setReason(request.getReason());
        workflow.setBusinessId(request.getBusinessId());
        workflow.setBusinessType(request.getBusinessType());
        
        if (request.getAttachmentUrls() != null && !request.getAttachmentUrls().isEmpty()) {
            workflow.setAttachmentUrls(String.join(",", request.getAttachmentUrls()));
        }
        
        workflow.setStatus(ApprovalStatus.PENDING);
        workflow.setUrgencyLevel(request.getUrgencyLevel() != null ? request.getUrgencyLevel() : 1);
        workflow.setRemark(request.getRemark());
        workflow.setCreatedAt(LocalDateTime.now());
        workflow.setUpdatedAt(LocalDateTime.now());

        if (request.getApproverIds() != null && !request.getApproverIds().isEmpty()) {
            workflow.setCurrentNodeId(1L);
            workflow.setCurrentApproverId(request.getApproverIds().get(0));
            if (request.getApproverNames() != null && !request.getApproverNames().isEmpty()) {
                workflow.setCurrentApproverName(request.getApproverNames().get(0));
            }
            workflow.setCurrentNodeName("审批节点1");
        }

        save(workflow);

        ApprovalHistory history = new ApprovalHistory();
        history.setWorkflowId(workflow.getId());
        history.setNodeOrder(0);
        history.setNodeName("提交申请");
        history.setOperatorId(request.getApplicantId());
        history.setOperatorName(request.getApplicantName());
        history.setAction("submit");
        history.setComment("提交审批申请");
        history.setOperatedAt(LocalDateTime.now());
        approvalHistoryMapper.insert(history);

        return workflow;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApprovalWorkflow approve(Long workflowId, ApprovalActionRequest request) {
        ApprovalWorkflow workflow = getById(workflowId);
        if (workflow == null) {
            throw new BusinessException("审批流程不存在");
        }
        if (workflow.getStatus() != ApprovalStatus.PENDING) {
            throw new BusinessException("审批流程已完成或已取消");
        }
        if (!request.getOperatorId().equals(workflow.getCurrentApproverId())) {
            throw new BusinessException("您不是当前节点的审批人");
        }

        Integer currentNodeOrder = workflow.getCurrentNodeId() != null ? workflow.getCurrentNodeId().intValue() : 1;
        
        ApprovalHistory history = new ApprovalHistory();
        history.setWorkflowId(workflowId);
        history.setNodeOrder(currentNodeOrder);
        history.setNodeName(workflow.getCurrentNodeName());
        history.setOperatorId(request.getOperatorId());
        history.setOperatorName(request.getOperatorName());
        history.setAction("approve");
        history.setComment(request.getComment());
        history.setOperatedAt(LocalDateTime.now());
        approvalHistoryMapper.insert(history);

        Long nextApproverId = request.getNextApproverId();
        if (nextApproverId == null) {
            workflow.setStatus(ApprovalStatus.APPROVED);
            workflow.setFinishedAt(LocalDateTime.now());
            workflow.setCurrentApproverId(null);
            workflow.setCurrentApproverName(null);
        } else {
            workflow.setCurrentNodeId(workflow.getCurrentNodeId() + 1);
            workflow.setCurrentApproverId(nextApproverId);
            workflow.setCurrentApproverName(request.getNextApproverName());
            workflow.setCurrentNodeName("审批节点" + (currentNodeOrder + 1));
        }
        
        workflow.setUpdatedAt(LocalDateTime.now());
        updateById(workflow);

        return workflow;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApprovalWorkflow reject(Long workflowId, ApprovalActionRequest request) {
        ApprovalWorkflow workflow = getById(workflowId);
        if (workflow == null) {
            throw new BusinessException("审批流程不存在");
        }
        if (workflow.getStatus() != ApprovalStatus.PENDING) {
            throw new BusinessException("审批流程已完成或已取消");
        }
        if (!request.getOperatorId().equals(workflow.getCurrentApproverId())) {
            throw new BusinessException("您不是当前节点的审批人");
        }

        Integer currentNodeOrder = workflow.getCurrentNodeId() != null ? workflow.getCurrentNodeId().intValue() : 1;
        
        ApprovalHistory history = new ApprovalHistory();
        history.setWorkflowId(workflowId);
        history.setNodeOrder(currentNodeOrder);
        history.setNodeName(workflow.getCurrentNodeName());
        history.setOperatorId(request.getOperatorId());
        history.setOperatorName(request.getOperatorName());
        history.setAction("reject");
        history.setComment(request.getComment());
        history.setOperatedAt(LocalDateTime.now());
        approvalHistoryMapper.insert(history);

        workflow.setStatus(ApprovalStatus.REJECTED);
        workflow.setFinishedAt(LocalDateTime.now());
        workflow.setUpdatedAt(LocalDateTime.now());
        updateById(workflow);

        return workflow;
    }

    @Override
    public ApprovalWorkflow getWorkflowById(Long workflowId) {
        ApprovalWorkflow workflow = getById(workflowId);
        if (workflow == null) {
            throw new BusinessException("审批流程不存在");
        }
        return workflow;
    }

    @Override
    public List<ApprovalWorkflow> getMyPendingApprovals(Long userId) {
        return baseMapper.findPendingByApprover(userId);
    }

    @Override
    public List<ApprovalWorkflow> getMyApplications(Long userId) {
        return baseMapper.findByApplicant(userId);
    }

    @Override
    public List<ApprovalHistory> getWorkflowHistory(Long workflowId) {
        return approvalHistoryMapper.findByWorkflowId(workflowId);
    }

    @Override
    public int getPendingCount(Long userId) {
        return baseMapper.countPendingByApprover(userId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApprovalWorkflow withdraw(Long workflowId, Long userId) {
        ApprovalWorkflow workflow = getById(workflowId);
        if (workflow == null) {
            throw new BusinessException("审批流程不存在");
        }
        if (!userId.equals(workflow.getApplicantId())) {
            throw new BusinessException("只有申请人可以撤回审批");
        }
        if (workflow.getStatus() != ApprovalStatus.PENDING) {
            throw new BusinessException("审批流程已完成或已取消，无法撤回");
        }

        ApprovalHistory history = new ApprovalHistory();
        history.setWorkflowId(workflowId);
        history.setNodeOrder(workflow.getCurrentNodeId() != null ? workflow.getCurrentNodeId().intValue() : 1);
        history.setNodeName(workflow.getCurrentNodeName());
        history.setOperatorId(userId);
        history.setAction("withdraw");
        history.setComment("撤回审批申请");
        history.setOperatedAt(LocalDateTime.now());
        approvalHistoryMapper.insert(history);

        workflow.setStatus(ApprovalStatus.WITHDRAWN);
        workflow.setFinishedAt(LocalDateTime.now());
        workflow.setUpdatedAt(LocalDateTime.now());
        updateById(workflow);

        return workflow;
    }

    private String generateWorkflowNo() {
        String dateStr = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return "WF" + dateStr + randomStr;
    }
}
