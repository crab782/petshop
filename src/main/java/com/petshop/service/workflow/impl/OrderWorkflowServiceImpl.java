package com.petshop.service.workflow.impl;

import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.dto.workflow.ProcessInstanceStartRequest;
import com.petshop.dto.workflow.TaskCompleteRequest;
import com.petshop.exception.BusinessException;
import com.petshop.service.workflow.OrderWorkflowService;
import com.petshop.service.workflow.WorkflowService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderWorkflowServiceImpl implements OrderWorkflowService {

    private final WorkflowService workflowService;

    @Override
    @Transactional
    public ProcessInstanceDTO startOrderApprovalProcess(Long orderId, String orderNo, BigDecimal orderAmount, String userId) {
        ProcessInstanceStartRequest request = new ProcessInstanceStartRequest();
        request.setProcessDefinitionKey("OrderApprovalProcess");
        request.setBusinessKey(orderNo);
        request.setBusinessType("ORDER_APPROVAL");
        request.setTitle("订单审批 - " + orderNo);
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("orderId", orderId);
        variables.put("orderNo", orderNo);
        variables.put("orderAmount", orderAmount);
        variables.put("initiator", userId);
        variables.put("startTime", System.currentTimeMillis());
        request.setVariables(variables);
        
        ProcessInstanceDTO result = workflowService.startProcess(request);
        
        log.info("订单审批流程已启动: orderId={}, orderNo={}, processInstanceId={}", 
                orderId, orderNo, result.getProcessInstanceId());
        
        return result;
    }

    @Override
    @Transactional
    public ProcessInstanceDTO startRefundApprovalProcess(Long refundId, String refundNo, BigDecimal refundAmount, String userId, String reason) {
        ProcessInstanceStartRequest request = new ProcessInstanceStartRequest();
        request.setProcessDefinitionKey("RefundApprovalProcess");
        request.setBusinessKey(refundNo);
        request.setBusinessType("REFUND_APPROVAL");
        request.setTitle("退款审批 - " + refundNo);
        
        Map<String, Object> variables = new HashMap<>();
        variables.put("refundId", refundId);
        variables.put("refundNo", refundNo);
        variables.put("refundAmount", refundAmount);
        variables.put("reason", reason);
        variables.put("initiator", userId);
        variables.put("startTime", System.currentTimeMillis());
        request.setVariables(variables);
        
        ProcessInstanceDTO result = workflowService.startProcess(request);
        
        log.info("退款审批流程已启动: refundId={}, refundNo={}, processInstanceId={}", 
                refundId, refundNo, result.getProcessInstanceId());
        
        return result;
    }

    @Override
    @Transactional
    public void approveOrder(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setApproved(true);
        request.setComment(comment);
        
        workflowService.completeTask(request, userId);
        
        log.info("订单审批通过: taskId={}, userId={}", taskId, userId);
    }

    @Override
    @Transactional
    public void rejectOrder(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setApproved(false);
        request.setComment(comment);
        
        workflowService.completeTask(request, userId);
        
        log.info("订单审批拒绝: taskId={}, userId={}", taskId, userId);
    }

    @Override
    @Transactional
    public void approveRefund(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setApproved(true);
        request.setComment(comment);
        
        workflowService.completeTask(request, userId);
        
        log.info("退款审批通过: taskId={}, userId={}", taskId, userId);
    }

    @Override
    @Transactional
    public void rejectRefund(String taskId, String userId, String comment) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setApproved(false);
        request.setComment(comment);
        
        workflowService.completeTask(request, userId);
        
        log.info("退款审批拒绝: taskId={}, userId={}", taskId, userId);
    }

    @Override
    public String getOrderApprovalStatus(Long orderId) {
        throw new BusinessException("功能开发中");
    }

    @Override
    public String getRefundApprovalStatus(Long refundId) {
        throw new BusinessException("功能开发中");
    }
}
