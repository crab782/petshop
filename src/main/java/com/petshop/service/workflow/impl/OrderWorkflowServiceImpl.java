package com.petshop.service.workflow.impl;

import com.petshop.service.workflow.OrderWorkflowService;
import com.petshop.dto.workflow.ProcessInstanceDTO;
import java.math.BigDecimal;
import org.springframework.stereotype.Service;

@Service
public class OrderWorkflowServiceImpl implements OrderWorkflowService {

    @Override
    public ProcessInstanceDTO startOrderApprovalProcess(Long orderId, String orderNo, BigDecimal orderAmount, String userId) {
        return null;
    }

    @Override
    public ProcessInstanceDTO startRefundApprovalProcess(Long refundId, String refundNo, BigDecimal refundAmount, String userId, String reason) {
        return null;
    }

    @Override
    public void approveOrder(String taskId, String userId, String comment) {
        // TODO
    }

    @Override
    public void rejectOrder(String taskId, String userId, String comment) {
        // TODO
    }

    @Override
    public void approveRefund(String taskId, String userId, String comment) {
        // TODO
    }

    @Override
    public void rejectRefund(String taskId, String userId, String comment) {
        // TODO
    }

    @Override
    public String getOrderApprovalStatus(Long orderId) {
        return null;
    }

    @Override
    public String getRefundApprovalStatus(Long refundId) {
        return null;
    }

}