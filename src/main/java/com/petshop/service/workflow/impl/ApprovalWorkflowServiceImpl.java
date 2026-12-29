package com.petshop.service.workflow.impl;

import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.dto.workflow.ProcessInstanceStartRequest;
import com.petshop.dto.workflow.TaskCompleteRequest;
import com.petshop.service.workflow.ApprovalWorkflowService;
import com.petshop.service.workflow.WorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class ApprovalWorkflowServiceImpl implements ApprovalWorkflowService {

    @Autowired
    private WorkflowService workflowService;

    @Override
    public ProcessInstanceDTO startApprovalProcess(String approvalId, String approvalType, String title, String initiator) {
        ProcessInstanceStartRequest request = new ProcessInstanceStartRequest();
        request.setProcessDefinitionKey(approvalType == null || approvalType.isBlank() ? "approval" : approvalType);
        request.setBusinessKey(approvalId);
        request.setBusinessType("APPROVAL");
        request.setTitle(title);
        Map<String, Object> vars = new HashMap<>();
        if (initiator != null) {
            vars.put("initiator", initiator);
            vars.put("assignee", initiator);
        }
        request.setVariables(vars);
        return workflowService.startProcess(request);
    }

    @Override
    public void approveTask(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setComment(comment);
        request.setApproved(true);
        workflowService.completeTask(request, userId);
    }

    @Override
    public void rejectTask(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setComment(comment);
        request.setApproved(false);
        workflowService.completeTask(request, userId);
    }

    @Override
    public String getApprovalStatus(String processInstanceId) {
        ProcessInstanceDTO instance = workflowService.getProcessInstance(processInstanceId);
        return instance == null ? null : instance.getStatus();
    }

    @Override
    public void cancelApproval(String processInstanceId, String reason) {
        workflowService.terminateProcessInstance(processInstanceId, reason);
    }
}
