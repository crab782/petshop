package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.RefundManagement;
import com.petshop.mapper.erp.finance.RefundManagementMapper;
import com.petshop.service.erp.finance.RefundManagementService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

/**
 * 退款管理 Service 实现类
 */
@Service
public class RefundManagementServiceImpl extends ServiceImpl<RefundManagementMapper, RefundManagement> implements RefundManagementService {

    @Autowired
    private RefundManagementMapper refundManagementMapper;

    @Override
    public ApiResponse<Map<String, Object>> getRefundPage(Long orderId, Integer status, Integer refundType, Integer pageNum, Integer pageSize) {
        Page<RefundManagement> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<RefundManagement> wrapper = new LambdaQueryWrapper<>();
        
        if (orderId != null) {
            wrapper.eq(RefundManagement::getOrderId, orderId);
        }
        if (status != null) {
            wrapper.eq(RefundManagement::getRefundStatus, status);
        }
        if (refundType != null) {
            wrapper.eq(RefundManagement::getRefundType, refundType);
        }
        wrapper.orderByDesc(RefundManagement::getCreatedAt);
        
        Page<RefundManagement> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<RefundManagement> getRefundDetail(Long id) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        return ApiResponse.success(refundManagement);
    }

    @Override
    public ApiResponse<RefundManagement> createRefund(RefundManagement refundManagement) {
        refundManagement.setCreatedAt(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        this.save(refundManagement);
        return ApiResponse.success(refundManagement);
    }

    @Override
    public ApiResponse<String> applyRefund(Long orderId, Long userId, Double amount, String reason, Integer refundType) {
        RefundManagement refundManagement = new RefundManagement();
        refundManagement.setOrderId(orderId);
        refundManagement.setUserId(userId);
        refundManagement.setApplyRefundAmount(java.math.BigDecimal.valueOf(amount));
        refundManagement.setRefundReason(0);
        refundManagement.setRefundType(refundType);
        refundManagement.setRefundStatus(0);
        refundManagement.setApplyTime(LocalDateTime.now());
        refundManagement.setCreatedAt(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.save(refundManagement);
        
        return ApiResponse.success("退款申请已提交");
    }

    @Override
    public ApiResponse<String> auditRefund(Long id, Boolean approved, String opinion) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        
        refundManagement.setRefundStatus(approved ? 1 : 3);
        refundManagement.setMerchantAuditOpinion(approved ? 1 : 0);
        refundManagement.setMerchantAuditRemark(opinion);
        refundManagement.setMerchantAuditTime(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(refundManagement);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<String> confirmRefund(Long id, String transactionNo) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        
        refundManagement.setRefundStatus(2);
        refundManagement.setReturnLogisticsNo(transactionNo);
        refundManagement.setRefundTime(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(refundManagement);
        
        return ApiResponse.success("退款确认成功");
    }

    @Override
    public ApiResponse<String> rejectRefund(Long id, String reason) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        
        refundManagement.setRefundStatus(3);
        refundManagement.setMerchantAuditRemark(reason);
        refundManagement.setMerchantAuditTime(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(refundManagement);
        
        return ApiResponse.success("已拒绝退款申请");
    }

    @Override
    public ApiResponse<List<RefundManagement>> getPendingRefunds() {
        LambdaQueryWrapper<RefundManagement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RefundManagement::getRefundStatus, 0)
                .orderByAsc(RefundManagement::getCreatedAt);
        List<RefundManagement> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Double> getTotalRefundAmount(LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<RefundManagement> wrapper = new LambdaQueryWrapper<>();
        if (startDate != null) {
            wrapper.ge(RefundManagement::getCreatedAt, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(RefundManagement::getCreatedAt, endDate.atTime(23, 59, 59));
        }
        wrapper.in(RefundManagement::getRefundStatus, 1, 2);
        
        List<RefundManagement> list = this.list(wrapper);
        BigDecimal total = list.stream()
                .map(RefundManagement::getActualRefundAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        return ApiResponse.success(total.doubleValue());
    }

    @Override
    public ApiResponse<List<RefundManagement>> getUserRefundHistory(Long userId) {
        LambdaQueryWrapper<RefundManagement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RefundManagement::getUserId, userId)
                .orderByDesc(RefundManagement::getCreatedAt);
        List<RefundManagement> list = this.list(wrapper);
        return ApiResponse.success(list);
    }
}
