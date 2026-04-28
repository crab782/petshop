package com.petshop.service.workflow;

import com.petshop.dto.workflow.ProcessInstanceDTO;

import java.math.BigDecimal;

public interface OrderWorkflowService {
    
    ProcessInstanceDTO startOrderApprovalProcess(Long orderId, String orderNo, BigDecimal orderAmount, String userId);
    
    ProcessInstanceDTO startRefundApprovalProcess(Long refundId, String refundNo, BigDecimal refundAmount, String userId, String reason);
    
    void approveOrder(String taskId, String userId, String comment);
    
    void rejectOrder(String taskId, String userId, String comment);
    
    void approveRefund(String taskId, String userId, String comment);
    
    void rejectRefund(String taskId, String userId, String comment);
    
    String getOrderApprovalStatus(Long orderId);
    
    String getRefundApprovalStatus(Long refundId);
}
