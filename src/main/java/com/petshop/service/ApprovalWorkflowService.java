package com.petshop.service;

import com.petshop.dto.ApprovalActionRequest;
import com.petshop.dto.ApprovalWorkflowRequest;
import com.petshop.entity.ApprovalHistory;
import com.petshop.entity.ApprovalWorkflow;

import java.util.List;

public interface ApprovalWorkflowService {

    ApprovalWorkflow createWorkflow(ApprovalWorkflowRequest request);

    ApprovalWorkflow approve(Long workflowId, ApprovalActionRequest request);

    ApprovalWorkflow reject(Long workflowId, ApprovalActionRequest request);

    ApprovalWorkflow getWorkflowById(Long workflowId);

    List<ApprovalWorkflow> getMyPendingApprovals(Long userId);

    List<ApprovalWorkflow> getMyApplications(Long userId);

    List<ApprovalHistory> getWorkflowHistory(Long workflowId);

    int getPendingCount(Long userId);

    ApprovalWorkflow withdraw(Long workflowId, Long userId);
}
