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
    public ApiResponse<Map<String, Object>> getRefundManagementPage(Long orderId, Integer orderType, Integer refundType, Integer refundStatus, Integer platformIntervention, Integer pageNum, Integer pageSize) {
        Page<RefundManagement> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<RefundManagement> wrapper = new LambdaQueryWrapper<>();
        
        if (orderId != null) {
            wrapper.eq(RefundManagement::getOrderId, orderId);
        }
        if (orderType != null) {
            wrapper.eq(RefundManagement::getOrderType, orderType);
        }
        if (refundType != null) {
            wrapper.eq(RefundManagement::getRefundType, refundType);
        }
        if (refundStatus != null) {
            wrapper.eq(RefundManagement::getRefundStatus, refundStatus);
        }
        if (platformIntervention != null) {
            wrapper.eq(RefundManagement::getPlatformIntervention, platformIntervention);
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
    public ApiResponse<RefundManagement> getRefundManagementDetail(Long id) {
        return getRefundDetail(id);
    }

    @Override
    public ApiResponse<RefundManagement> createRefund(RefundManagement refundManagement) {
        refundManagement.setCreatedAt(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        this.save(refundManagement);
        return ApiResponse.success(refundManagement);
    }

    @Override
    public ApiResponse<RefundManagement> createRefundManagement(RefundManagement refundManagement) {
        return createRefund(refundManagement);
    }

    @Override
    public ApiResponse<RefundManagement> updateRefundManagement(RefundManagement refundManagement) {
        RefundManagement existing = this.getById(refundManagement.getId());
        if (existing == null) {
            return ApiResponse.error("退款记录不存在");
        }
        refundManagement.setUpdatedAt(LocalDateTime.now());
        this.updateById(refundManagement);
        return ApiResponse.success(refundManagement);
    }

    @Override
    public ApiResponse<String> deleteRefundManagement(Long id) {
        RefundManagement existing = this.getById(id);
        if (existing == null) {
            return ApiResponse.error("退款记录不存在");
        }
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<String> applyRefund(Long orderId, Long userId, Double amount, String reason, Integer refundType) {
        RefundManagement refundManagement = new RefundManagement();
        refundManagement.setOrderId(orderId);
        refundManagement.setUserId(userId);
        refundManagement.setApplyRefundAmount(BigDecimal.valueOf(amount));
        refundManagement.setRefundDescription(reason);
        refundManagement.setRefundType(refundType);
        refundManagement.setRefundStatus(0);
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
        
        refundManagement.setRefundStatus(approved ? 2 : 3);
        refundManagement.setPlatformOpinion(opinion);
        refundManagement.setPlatformHandleTime(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(refundManagement);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<String> platformApprove(Long id, String opinion) {
        return auditRefund(id, true, opinion);
    }

    @Override
    public ApiResponse<String> platformReject(Long id, String reason) {
        return auditRefund(id, false, reason);
    }

    @Override
    public ApiResponse<String> platformIntervene(Long id, String opinion) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        
        refundManagement.setPlatformIntervention(1);
        refundManagement.setPlatformOpinion(opinion);
        refundManagement.setPlatformHandleTime(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(refundManagement);
        
        return ApiResponse.success("平台介入处理成功");
    }

    @Override
    public ApiResponse<String> confirmRefund(Long id, String transactionNo) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        
        refundManagement.setRefundStatus(4);
        refundManagement.setRefundTime(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(refundManagement);
        
        return ApiResponse.success("退款确认成功");
    }

    @Override
    public ApiResponse<String> executeRefund(Long id) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        
        refundManagement.setRefundStatus(4);
        refundManagement.setRefundTime(LocalDateTime.now());
        refundManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(refundManagement);
        
        return ApiResponse.success("退款执行成功");
    }

    @Override
    public ApiResponse<String> rejectRefund(Long id, String reason) {
        RefundManagement refundManagement = this.getById(id);
        if (refundManagement == null) {
            return ApiResponse.error("退款记录不存在");
        }
        
        refundManagement.setRefundStatus(3);
        refundManagement.setPlatformOpinion(reason);
        refundManagement.setPlatformHandleTime(LocalDateTime.now());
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
        wrapper.in(RefundManagement::getRefundStatus, 2, 4);
        
        List<RefundManagement> list = this.list(wrapper);
        double total = list.stream()
                .mapToDouble(r -> r.getActualRefundAmount() != null ? r.getActualRefundAmount().doubleValue() : 0.0)
                .sum();
        
        return ApiResponse.success(Math.round(total * 100.0) / 100.0);
    }

    @Override
    public ApiResponse<List<RefundManagement>> getUserRefundHistory(Long userId) {
        LambdaQueryWrapper<RefundManagement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RefundManagement::getUserId, userId)
                .orderByDesc(RefundManagement::getCreatedAt);
        List<RefundManagement> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> getRefundStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        LambdaQueryWrapper<RefundManagement> totalWrapper = new LambdaQueryWrapper<>();
        long totalCount = this.count(totalWrapper);
        statistics.put("totalCount", totalCount);
        
        LambdaQueryWrapper<RefundManagement> pendingWrapper = new LambdaQueryWrapper<>();
        pendingWrapper.eq(RefundManagement::getRefundStatus, 0);
        long pendingCount = this.count(pendingWrapper);
        statistics.put("pendingCount", pendingCount);
        
        LambdaQueryWrapper<RefundManagement> completedWrapper = new LambdaQueryWrapper<>();
        completedWrapper.eq(RefundManagement::getRefundStatus, 4);
        long completedCount = this.count(completedWrapper);
        statistics.put("completedCount", completedCount);
        
        LambdaQueryWrapper<RefundManagement> interventionWrapper = new LambdaQueryWrapper<>();
        interventionWrapper.eq(RefundManagement::getPlatformIntervention, 1);
        long interventionCount = this.count(interventionWrapper);
        statistics.put("interventionCount", interventionCount);
        
        return ApiResponse.success(statistics);
    }
}
