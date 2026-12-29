package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ApprovalActionRequest;
import com.petshop.dto.ApprovalWorkflowRequest;
import com.petshop.entity.ApprovalHistory;
import com.petshop.entity.ApprovalWorkflow;
import com.petshop.enums.ApprovalStatus;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.ApprovalHistoryMapper;
import com.petshop.mapper.ApprovalWorkflowMapper;
import com.petshop.service.ApprovalWorkflowService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service("approvalWorkflowServiceImplCore2")
public class ApprovalWorkflowServiceImpl extends ServiceImpl<ApprovalWorkflowMapper, ApprovalWorkflow> implements ApprovalWorkflowService {

    @Autowired
    private ApprovalWorkflowMapper workflowMapper;

    @Autowired
    private ApprovalHistoryMapper historyMapper;

    @Override
    @Transactional
    public ApprovalWorkflow createWorkflow(ApprovalWorkflowRequest request) {
        if (request == null || request.getType() == null || request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BusinessException("审批类型和标题不能为空");
        }
        if (request.getApplicantId() == null) {
            throw new BusinessException("申请人ID不能为空");
        }
        if (request.getReason() == null || request.getReason().isBlank()) {
            throw new BusinessException("申请原因不能为空");
        }
        LocalDateTime now = LocalDateTime.now();
        ApprovalWorkflow workflow = ApprovalWorkflow.builder()
                .workflowNo("AP" + now.format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                        + UUID.randomUUID().toString().substring(0, 4).toUpperCase())
                .type(request.getType())
                .title(request.getTitle())
                .applicantId(request.getApplicantId())
                .applicantName(request.getApplicantName())
                .department(request.getDepartment())
                .reason(request.getReason())
                .businessId(request.getBusinessId())
                .businessType(request.getBusinessType())
                .attachmentUrls(request.getAttachmentUrls() == null || request.getAttachmentUrls().isEmpty()
                        ? null : String.join(",", request.getAttachmentUrls()))
                .currentNodeId(1L)
                .currentNodeName("提交申请")
                .currentApproverId(request.getApproverIds() != null && !request.getApproverIds().isEmpty()
                        ? request.getApproverIds().get(0) : null)
                .currentApproverName(request.getApproverNames() != null && !request.getApproverNames().isEmpty()
                        ? request.getApproverNames().get(0) : null)
                .status(ApprovalStatus.PENDING)
                .urgencyLevel(request.getUrgencyLevel() == null ? 1 : request.getUrgencyLevel())
                .remark(request.getRemark())
                .createdAt(now)
                .updatedAt(now)
                .build();
        workflowMapper.insert(workflow);
        addHistory(workflow.getId(), 1, "提交申请", request.getApplicantId(),
                request.getApplicantName(), "submit", request.getReason());
        return workflow;
    }

    @Override
    @Transactional
    public ApprovalWorkflow approve(Long workflowId, ApprovalActionRequest request) {
        ApprovalWorkflow workflow = requireWorkflow(workflowId);
        ensurePending(workflow);
        LocalDateTime now = LocalDateTime.now();
        workflow.setStatus(ApprovalStatus.APPROVED);
        workflow.setCurrentNodeId(workflow.getCurrentNodeId() == null ? 2L : workflow.getCurrentNodeId() + 1);
        workflow.setCurrentNodeName("审批完成");
        workflow.setUpdatedAt(now);
        workflow.setFinishedAt(now);
        workflowMapper.updateById(workflow);
        addHistory(workflowId, nextNodeOrder(workflowId), workflow.getCurrentNodeName(),
                request == null ? null : request.getOperatorId(),
                request == null ? null : request.getOperatorName(),
                "approve", request == null ? null : request.getComment());
        return workflow;
    }

    @Override
    @Transactional
    public ApprovalWorkflow reject(Long workflowId, ApprovalActionRequest request) {
        ApprovalWorkflow workflow = requireWorkflow(workflowId);
        ensurePending(workflow);
        LocalDateTime now = LocalDateTime.now();
        workflow.setStatus(ApprovalStatus.REJECTED);
        workflow.setCurrentNodeName("已拒绝");
        workflow.setUpdatedAt(now);
        workflow.setFinishedAt(now);
        workflowMapper.updateById(workflow);
        addHistory(workflowId, nextNodeOrder(workflowId), "审批拒绝",
                request == null ? null : request.getOperatorId(),
                request == null ? null : request.getOperatorName(),
                "reject", request == null ? null : request.getComment());
        return workflow;
    }

    @Override
    public ApprovalWorkflow getWorkflowById(Long workflowId) {
        return workflowMapper.selectById(workflowId);
    }

    @Override
    public List<ApprovalWorkflow> getMyPendingApprovals(Long userId) {
        if (userId == null) {
            return List.of();
        }
        return workflowMapper.findPendingByApprover(userId);
    }

    @Override
    public List<ApprovalWorkflow> getMyApplications(Long userId) {
        if (userId == null) {
            return List.of();
        }
        return workflowMapper.findByApplicant(userId);
    }

    @Override
    public List<ApprovalHistory> getWorkflowHistory(Long workflowId) {
        if (workflowId == null) {
            return List.of();
        }
        return historyMapper.findByWorkflowId(workflowId);
    }

    @Override
    public int getPendingCount(Long userId) {
        if (userId == null) {
            return 0;
        }
        return workflowMapper.countPendingByApprover(userId);
    }

    @Override
    @Transactional
    public ApprovalWorkflow withdraw(Long workflowId, Long userId) {
        ApprovalWorkflow workflow = requireWorkflow(workflowId);
        if (userId != null && workflow.getApplicantId() != null && !workflow.getApplicantId().equals(userId)) {
            throw new BusinessException("无权撤回该审批申请");
        }
        if (workflow.getStatus() != ApprovalStatus.PENDING && workflow.getStatus() != ApprovalStatus.APPROVING) {
            throw new BusinessException("当前状态不可撤回");
        }
        LocalDateTime now = LocalDateTime.now();
        workflow.setStatus(ApprovalStatus.WITHDRAWN);
        workflow.setCurrentNodeName("已撤回");
        workflow.setUpdatedAt(now);
        workflow.setFinishedAt(now);
        workflowMapper.updateById(workflow);
        addHistory(workflowId, nextNodeOrder(workflowId), "撤回申请", userId, null, "withdraw", null);
        return workflow;
    }

    private ApprovalWorkflow requireWorkflow(Long workflowId) {
        ApprovalWorkflow workflow = workflowMapper.selectById(workflowId);
        if (workflow == null) {
            throw new BusinessException("审批流程不存在");
        }
        return workflow;
    }

    private void ensurePending(ApprovalWorkflow workflow) {
        if (workflow.getStatus() != ApprovalStatus.PENDING && workflow.getStatus() != ApprovalStatus.APPROVING) {
            throw new BusinessException("当前审批状态不可操作：" + workflow.getStatus());
        }
    }

    private int nextNodeOrder(Long workflowId) {
        Integer max = historyMapper.findMaxNodeOrder(workflowId);
        return (max == null ? 0 : max) + 1;
    }

    private void addHistory(Long workflowId, Integer nodeOrder, String nodeName,
                            Long operatorId, String operatorName, String action, String comment) {
        ApprovalHistory history = new ApprovalHistory();
        history.setWorkflowId(workflowId);
        history.setNodeOrder(nodeOrder);
        history.setNodeName(nodeName);
        history.setOperatorId(operatorId);
        history.setOperatorName(operatorName);
        history.setAction(action);
        history.setComment(comment);
        history.setOperatedAt(LocalDateTime.now());
        historyMapper.insert(history);
    }
}
