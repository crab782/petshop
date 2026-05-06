package com.petshop.service.impl.workflow;

import com.petshop.service.impl.ApprovalWorkflowServiceImpl;


import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.service.ApprovalWorkflowService;


import org.springframework.stereotype.Service;

@Service
public class ApprovalWorkflowServiceImpl implements ApprovalWorkflowService {

    @Override
    public ProcessInstanceDTO startApprovalProcess(String approvalId, String approvalType, String title, String initiator) {
        return null;
    }

    @Override
    public void approveTask(String taskId, String userId, String comment) {
        // TODO: implement
    }

    @Override
    public void rejectTask(String taskId, String userId, String comment) {
        // TODO: implement
    }

    @Override
    public String getApprovalStatus(String processInstanceId) {
        return "";
    }

    @Override
    public void cancelApproval(String processInstanceId, String reason) {
        // TODO: implement
    }
}
