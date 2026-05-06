package com.petshop.service.impl;

import com.petshop.entity.ApprovalHistory;
import com.petshop.entity.ApprovalWorkflow;
import com.petshop.service.impl.ApprovalWorkflowServiceImpl;


import com.petshop.dto.ApprovalActionRequest;
import com.petshop.dto.ApprovalWorkflowRequest;
import com.petshop.service.ApprovalWorkflowService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ApprovalWorkflowServiceImpl implements ApprovalWorkflowService {

    @Override
    public ApprovalWorkflow createWorkflow(ApprovalWorkflowRequest request) {
        return null;
    }

    @Override
    public ApprovalWorkflow approve(Long workflowId, ApprovalActionRequest request) {
        return null;
    }

    @Override
    public ApprovalWorkflow reject(Long workflowId, ApprovalActionRequest request) {
        return null;
    }

    @Override
    public ApprovalWorkflow getWorkflowById(Long workflowId) {
        return null;
    }

    @Override
    public List<ApprovalWorkflow> getMyPendingApprovals(Long userId) {
        return List.of();
    }

    @Override
    public List<ApprovalWorkflow> getMyApplications(Long userId) {
        return List.of();
    }

    @Override
    public List<ApprovalHistory> getWorkflowHistory(Long workflowId) {
        return List.of();
    }

    @Override
    public int getPendingCount(Long userId) {
        return 0;
    }

    @Override
    public ApprovalWorkflow withdraw(Long workflowId, Long userId) {
        return null;
    }
}
