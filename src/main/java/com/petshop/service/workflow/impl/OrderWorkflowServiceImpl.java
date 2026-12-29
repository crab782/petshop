package com.petshop.service.workflow.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.workflow.ProcessInstanceDTO;
import com.petshop.dto.workflow.ProcessInstanceStartRequest;
import com.petshop.dto.workflow.TaskCompleteRequest;
import com.petshop.entity.workflow.WfProcessInstance;
import com.petshop.mapper.WfProcessInstanceMapper;
import com.petshop.service.workflow.OrderWorkflowService;
import com.petshop.service.workflow.WorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrderWorkflowServiceImpl implements OrderWorkflowService {

    @Autowired
    private WorkflowService workflowService;

    @Autowired
    private WfProcessInstanceMapper instanceMapper;

    @Override
    public ProcessInstanceDTO startOrderApprovalProcess(Long orderId, String orderNo, BigDecimal orderAmount, String userId) {
        ProcessInstanceStartRequest request = new ProcessInstanceStartRequest();
        request.setProcessDefinitionKey("order_approval");
        request.setBusinessKey(String.valueOf(orderId));
        request.setBusinessType("ORDER");
        request.setTitle("订单审批：" + orderNo);
        Map<String, Object> vars = new HashMap<>();
        vars.put("orderId", orderId);
        vars.put("orderNo", orderNo);
        vars.put("orderAmount", orderAmount);
        if (userId != null) {
            vars.put("initiator", userId);
            vars.put("assignee", userId);
        }
        request.setVariables(vars);
        return workflowService.startProcess(request);
    }

    @Override
    public ProcessInstanceDTO startRefundApprovalProcess(Long refundId, String refundNo, BigDecimal refundAmount,
                                                         String userId, String reason) {
        ProcessInstanceStartRequest request = new ProcessInstanceStartRequest();
        request.setProcessDefinitionKey("refund_approval");
        request.setBusinessKey(String.valueOf(refundId));
        request.setBusinessType("REFUND");
        request.setTitle("退款审批：" + refundNo);
        Map<String, Object> vars = new HashMap<>();
        vars.put("refundId", refundId);
        vars.put("refundNo", refundNo);
        vars.put("refundAmount", refundAmount);
        vars.put("reason", reason);
        if (userId != null) {
            vars.put("initiator", userId);
            vars.put("assignee", userId);
        }
        request.setVariables(vars);
        return workflowService.startProcess(request);
    }

    @Override
    public void approveOrder(String taskId, String userId, String comment) {
        complete(taskId, userId, comment, true);
    }

    @Override
    public void rejectOrder(String taskId, String userId, String comment) {
        complete(taskId, userId, comment, false);
    }

    @Override
    public void approveRefund(String taskId, String userId, String comment) {
        complete(taskId, userId, comment, true);
    }

    @Override
    public void rejectRefund(String taskId, String userId, String comment) {
        complete(taskId, userId, comment, false);
    }

    @Override
    public String getOrderApprovalStatus(Long orderId) {
        return latestStatus(String.valueOf(orderId), "ORDER");
    }

    @Override
    public String getRefundApprovalStatus(Long refundId) {
        return latestStatus(String.valueOf(refundId), "REFUND");
    }

    private void complete(String taskId, String userId, String comment, boolean approved) {
        TaskCompleteRequest request = new TaskCompleteRequest();
        request.setTaskId(taskId);
        request.setComment(comment);
        request.setApproved(approved);
        workflowService.completeTask(request, userId);
    }

    private String latestStatus(String businessKey, String businessType) {
        List<WfProcessInstance> list = instanceMapper.selectList(
                new LambdaQueryWrapper<WfProcessInstance>()
                        .eq(WfProcessInstance::getBusinessKey, businessKey)
                        .eq(WfProcessInstance::getBusinessType, businessType)
                        .orderByDesc(WfProcessInstance::getId));
        return list.isEmpty() ? null : list.get(0).getStatus();
    }
}
