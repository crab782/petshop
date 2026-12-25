package com.petshop.service.impl;

import com.petshop.service.ApprovalWorkflowService;
import com.petshop.entity.ApprovalWorkflow;
import com.petshop.entity.ApprovalHistory;
import com.petshop.mapper.ApprovalWorkflowMapper;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import java.util.List;

@Service("approvalWorkflowServiceImplCore2")
public class ApprovalWorkflowServiceImpl extends ServiceImpl<ApprovalWorkflowMapper, ApprovalWorkflow> implements ApprovalWorkflowService {

    @Override
    public ApprovalWorkflow createWorkflow(com.petshop.dto.ApprovalWorkflowRequest request) { return null; }

    @Override
    public ApprovalWorkflow approve(Long workflowId, com.petshop.dto.ApprovalActionRequest request) { return null; }

    @Override
    public ApprovalWorkflow reject(Long workflowId, com.petshop.dto.ApprovalActionRequest request) { return null; }

    @Override
    public ApprovalWorkflow getWorkflowById(Long workflowId) { return null; }

    @Override
    public List<ApprovalWorkflow> getMyPendingApprovals(Long userId) { return List.of(); }

    @Override
    public List<ApprovalWorkflow> getMyApplications(Long userId) { return List.of(); }

    @Override
    public List<ApprovalHistory> getWorkflowHistory(Long workflowId) { return List.of(); }

    @Override
    public int getPendingCount(Long userId) { return 0; }

    @Override
    public ApprovalWorkflow withdraw(Long workflowId, Long userId) { return null; }
}
