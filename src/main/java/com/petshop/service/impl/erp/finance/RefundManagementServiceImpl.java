package com.petshop.service.impl.erp.finance;

import com.petshop.service.impl.erp.finance.RefundManagementServiceImpl;


import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.RefundManagement;
import com.petshop.service.erp.finance.RefundManagementService;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class RefundManagementServiceImpl implements RefundManagementService {

    @Override
    public ApiResponse<Map<String, Object>> getRefundPage(Long orderId, Integer status, Integer refundType, Integer pageNum, Integer pageSize) {
        return Map.of();
    }

    @Override
    public ApiResponse<RefundManagement> getRefundDetail(Long id) {
        return null;
    }

    @Override
    public ApiResponse<RefundManagement> createRefund(RefundManagement refundManagement) {
        return null;
    }

    @Override
    public ApiResponse<String> applyRefund(Long orderId, Long userId, Double amount, String reason, Integer refundType) {
        return null;
    }

    @Override
    public ApiResponse<String> auditRefund(Long id, Boolean approved, String opinion) {
        return null;
    }

    @Override
    public ApiResponse<String> confirmRefund(Long id, String transactionNo) {
        return null;
    }

    @Override
    public ApiResponse<String> rejectRefund(Long id, String reason) {
        return null;
    }

    @Override
    public ApiResponse<List<RefundManagement>> getPendingRefunds() {
        return List.of();
    }

    @Override
    public ApiResponse<Double> getTotalRefundAmount(LocalDate startDate, LocalDate endDate) {
        return null;
    }

    @Override
    public ApiResponse<List<RefundManagement>> getUserRefundHistory(Long userId) {
        return List.of();
    }
}
