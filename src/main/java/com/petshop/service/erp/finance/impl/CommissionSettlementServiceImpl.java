package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.CommissionSettlement;
import com.petshop.mapper.erp.finance.CommissionSettlementMapper;
import com.petshop.service.erp.finance.CommissionSettlementService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 佣金结算管理 Service 实现类
 */
@Service
public class CommissionSettlementServiceImpl extends ServiceImpl<CommissionSettlementMapper, CommissionSettlement> implements CommissionSettlementService {

    @Autowired
    private CommissionSettlementMapper commissionSettlementMapper;

    @Override
    public ApiResponse<Map<String, Object>> getCommissionSettlementPage(Long merchantId, Integer status, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize) {
        Page<CommissionSettlement> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<CommissionSettlement> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(CommissionSettlement::getMerchantId, merchantId);
        }
        if (status != null) {
            wrapper.eq(CommissionSettlement::getStatus, status);
        }
        if (startDate != null) {
            wrapper.ge(CommissionSettlement::getSettlementDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(CommissionSettlement::getSettlementDate, endDate.atTime(23, 59, 59));
        }
        wrapper.orderByDesc(CommissionSettlement::getCreatedAt);
        
        Page<CommissionSettlement> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<CommissionSettlement> getCommissionSettlementDetail(Long id) {
        CommissionSettlement commissionSettlement = this.getById(id);
        if (commissionSettlement == null) {
            return ApiResponse.error("佣金结算记录不存在");
        }
        return ApiResponse.success(commissionSettlement);
    }

    @Override
    public ApiResponse<CommissionSettlement> createCommissionSettlement(CommissionSettlement commissionSettlement) {
        commissionSettlement.setCreatedAt(LocalDateTime.now());
        commissionSettlement.setUpdatedAt(LocalDateTime.now());
        this.save(commissionSettlement);
        return ApiResponse.success(commissionSettlement);
    }

    @Override
    public ApiResponse<String> applySettlement(Long merchantId, Double amount, Integer orderCount, String remark) {
        CommissionSettlement commissionSettlement = new CommissionSettlement();
        commissionSettlement.setMerchantId(merchantId);
        commissionSettlement.setAmount(amount);
        commissionSettlement.setOrderCount(orderCount);
        commissionSettlement.setStatus(0);
        commissionSettlement.setRemark(remark);
        commissionSettlement.setSettlementDate(LocalDateTime.now());
        commissionSettlement.setCreatedAt(LocalDateTime.now());
        commissionSettlement.setUpdatedAt(LocalDateTime.now());
        
        this.save(commissionSettlement);
        
        return ApiResponse.success("结算申请已提交");
    }

    @Override
    public ApiResponse<String> auditSettlement(Long id, Boolean approved, String opinion) {
        CommissionSettlement commissionSettlement = this.getById(id);
        if (commissionSettlement == null) {
            return ApiResponse.error("佣金结算记录不存在");
        }
        
        commissionSettlement.setStatus(approved ? 1 : 2);
        commissionSettlement.setAuditOpinion(opinion);
        commissionSettlement.setAuditTime(LocalDateTime.now());
        commissionSettlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(commissionSettlement);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<String> confirmPayment(Long id, String transactionNo) {
        CommissionSettlement commissionSettlement = this.getById(id);
        if (commissionSettlement == null) {
            return ApiResponse.error("佣金结算记录不存在");
        }
        
        commissionSettlement.setStatus(3);
        commissionSettlement.setTransactionNo(transactionNo);
        commissionSettlement.setPaymentTime(LocalDateTime.now());
        commissionSettlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(commissionSettlement);
        
        return ApiResponse.success("打款确认成功");
    }

    @Override
    public ApiResponse<List<CommissionSettlement>> getPendingSettlements() {
        LambdaQueryWrapper<CommissionSettlement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CommissionSettlement::getStatus, 0)
                .orderByAsc(CommissionSettlement::getCreatedAt);
        List<CommissionSettlement> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Double> getPendingSettlementAmount(Long merchantId) {
        LambdaQueryWrapper<CommissionSettlement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CommissionSettlement::getMerchantId, merchantId)
                .eq(CommissionSettlement::getStatus, 0);
        List<CommissionSettlement> list = this.list(wrapper);
        
        double total = list.stream()
                .mapToDouble(CommissionSettlement::getAmount)
                .sum();
        
        return ApiResponse.success(Math.round(total * 100.0) / 100.0);
    }

    @Override
    public ApiResponse<List<CommissionSettlement>> getMerchantSettlementHistory(Long merchantId) {
        LambdaQueryWrapper<CommissionSettlement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CommissionSettlement::getMerchantId, merchantId)
                .orderByDesc(CommissionSettlement::getSettlementDate);
        List<CommissionSettlement> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<CommissionSettlement> updateCommissionSettlement(CommissionSettlement commissionSettlement) {
        commissionSettlement.setUpdatedAt(LocalDateTime.now());
        this.updateById(commissionSettlement);
        return ApiResponse.success(commissionSettlement);
    }

    @Override
    public ApiResponse<String> deleteCommissionSettlement(Long id) {
        CommissionSettlement commissionSettlement = this.getById(id);
        if (commissionSettlement == null) {
            return ApiResponse.error("佣金结算记录不存在");
        }
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<String> executeSettlement(Long id, String transferVoucher) {
        CommissionSettlement commissionSettlement = this.getById(id);
        if (commissionSettlement == null) {
            return ApiResponse.error("佣金结算记录不存在");
        }
        
        commissionSettlement.setStatus(3);
        commissionSettlement.setTransactionNo(transferVoucher);
        commissionSettlement.setPaymentTime(LocalDateTime.now());
        commissionSettlement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(commissionSettlement);
        
        return ApiResponse.success("结算执行成功");
    }

    @Override
    public ApiResponse<Map<String, Object>> getSettlementStatistics(Long merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        LambdaQueryWrapper<CommissionSettlement> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(CommissionSettlement::getMerchantId, merchantId);
        }
        if (startDate != null) {
            wrapper.ge(CommissionSettlement::getSettlementDate, startDate.atStartOfDay());
        }
        if (endDate != null) {
            wrapper.le(CommissionSettlement::getSettlementDate, endDate.atTime(23, 59, 59));
        }
        
        List<CommissionSettlement> list = this.list(wrapper);
        
        stats.put("totalCount", list.size());
        
        long pendingCount = list.stream().filter(c -> c.getStatus() == 0).count();
        stats.put("pendingCount", pendingCount);
        
        long approvedCount = list.stream().filter(c -> c.getStatus() == 1).count();
        stats.put("approvedCount", approvedCount);
        
        long rejectedCount = list.stream().filter(c -> c.getStatus() == 2).count();
        stats.put("rejectedCount", rejectedCount);
        
        long paidCount = list.stream().filter(c -> c.getStatus() == 3).count();
        stats.put("paidCount", paidCount);
        
        double totalAmount = list.stream()
                .filter(c -> c.getStatus() == 3)
                .mapToDouble(CommissionSettlement::getAmount)
                .sum();
        stats.put("totalAmount", totalAmount);
        
        return ApiResponse.success(stats);
    }
}
