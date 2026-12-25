package com.petshop.service.workflow.impl;

import com.petshop.service.workflow.ApprovalWorkflowService;
import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.dto.workflow.ProcessInstanceStartRequest;
import com.petshop.dto.workflow.TaskCompleteRequest;
import org.springframework.stereotype.Service;

@Service
public class ApprovalWorkflowServiceImpl implements ApprovalWorkflowService {

    @Override
    public ProcessInstanceDTO startApprovalProcess(String approvalId, String approvalType, String title, String initiator) {
        return null;
    }

    @Override
    public void approveTask(String taskId, String userId, String comment) {
        // TODO
    }

    @Override
    public void rejectTask(String taskId, String userId, String comment) {
        // TODO
    }

    @Override
    public String getApprovalStatus(String processInstanceId) {
        return null;
    }

    @Override
    public void cancelApproval(String processInstanceId, String reason) {
        // TODO
    }

}