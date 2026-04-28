package com.petshop.service.workflow.impl;

import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.dto.workflow.ProcessInstanceStartRequest;
import com.petshop.dto.workflow.TaskCompleteRequest;
import com.petshop.exception.BusinessException;
import com.petshop.service.workflow.ApprovalWorkflowService;
import com.petshop.service.workflow.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApprovalWorkflowServiceImpl implements ApprovalWorkflowService {

    private final WorkflowService workflowService;

    @Override
    @Transactional
    public ProcessInstanceDTO startApprovalProcess(String approvalId, String approvalType, String title, String initiator) {
        ProcessInstanceStartRequest request = new ProcessInstanceStartRequest();
        request.setProcessDefinitionKey(getProcessKey(approvalType));
        request.setBusinessKey(approvalId);
        request.setBusinessType(approvalType);
        request.setTitle(title);
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("approvalId", approvalId);
        variables.put("approvalType", approvalType);
        variables.put("initiator", initiator);
        variables.put("startTime", System.currentTimeMillis());
        request.setVariables(variables);
        
        return workflowService.startProcess(request);
    }

    @Override
    @Transactional
    public void approveTask(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setApproved(true);
        request.setComment(comment);
        
        workflowService.completeTask(request, userId);
        
        log.info("审批任务已通过: taskId={}, userId={}, comment={}", taskId, userId, comment);
    }

    @Override
    @Transactional
    public void rejectTask(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setApproved(false);
        request.setComment(comment);
        
        workflowService.completeTask(request, userId);
        
        log.info("审批任务已拒绝: taskId={}, userId={}, comment={}", taskId, userId, comment);
    }

    @Override
    public String getApprovalStatus(String processInstanceId) {
        ProcessInstanceDTO instance = workflowService.getProcessInstance(processInstanceId);
        return instance.getStatus();
    }

    @Override
    @Transactional
    public void cancelApproval(String processInstanceId, String reason) {
        workflowService.terminateProcessInstance(processInstanceId, reason);
        log.info("审批流程已取消: processInstanceId={}, reason={}", processInstanceId, reason);
    }

    private String getProcessKey(String approvalType) {
        return switch (approvalType) {
            case "ORDER_APPROVAL" -> "OrderApprovalProcess";
            case "REFUND_APPROVAL" -> "RefundApprovalProcess";
            case "LEAVE_APPROVAL" -> "LeaveApprovalProcess";
            case "EXPENSE_APPROVAL" -> "ExpenseApprovalProcess";
            default -> throw new BusinessException("不支持的审批类型: " + approvalType);
        };
    }
}
