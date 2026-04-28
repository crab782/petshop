package com.petshop.service.workflow;

import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.dto.workflow.ProcessInstanceStartRequest;
import com.petshop.dto.workflow.TaskCompleteRequest;

public interface ApprovalWorkflowService {
    
    ProcessInstanceDTO startApprovalProcess(String approvalId, String approvalType, String title, String initiator);
    
    void approveTask(String taskId, String userId, String comment);
    
    void rejectTask(String taskId, String userId, String comment);
    
    String getApprovalStatus(String processInstanceId);
    
    void cancelApproval(String processInstanceId, String reason);
}
