package com.petshop.service.erp.finance.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.DepositManagement;
import com.petshop.mapper.erp.finance.DepositManagementMapper;
import com.petshop.service.erp.finance.DepositManagementService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 保证金管理 Service 实现类
 */
@Service
public class DepositManagementServiceImpl extends ServiceImpl<DepositManagementMapper, DepositManagement> implements DepositManagementService {

    @Autowired
    private DepositManagementMapper depositManagementMapper;

    @Override
    public ApiResponse<Map<String, Object>> getDepositPage(Long merchantId, Integer status, Integer pageNum, Integer pageSize) {
        Page<DepositManagement> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<DepositManagement> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) {
            wrapper.eq(DepositManagement::getMerchantId, merchantId);
        }
        if (status != null) {
            wrapper.eq(DepositManagement::getStatus, status);
        }
        wrapper.orderByDesc(DepositManagement::getCreatedAt);
        
        Page<DepositManagement> resultPage = this.page(page, wrapper);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<DepositManagement> getDepositDetail(Long id) {
        DepositManagement depositManagement = this.getById(id);
        if (depositManagement == null) {
            return ApiResponse.error("保证金记录不存在");
        }
        return ApiResponse.success(depositManagement);
    }

    @Override
    public ApiResponse<DepositManagement> createDeposit(DepositManagement depositManagement) {
        depositManagement.setCreatedAt(LocalDateTime.now());
        depositManagement.setUpdatedAt(LocalDateTime.now());
        this.save(depositManagement);
        return ApiResponse.success(depositManagement);
    }

    @Override
    public ApiResponse<String> payDeposit(Long merchantId, Double amount, String paymentType, String transactionNo) {
        DepositManagement depositManagement = new DepositManagement();
        depositManagement.setMerchantId(merchantId);
        depositManagement.setAmount(amount);
        depositManagement.setPaymentType(paymentType);
        depositManagement.setTransactionNo(transactionNo);
        depositManagement.setType(1);
        depositManagement.setStatus("0");
        depositManagement.setCreatedAt(LocalDateTime.now());
        depositManagement.setUpdatedAt(LocalDateTime.now());
        
        this.save(depositManagement);
        
        return ApiResponse.success("保证金缴纳申请已提交");
    }

    @Override
    public ApiResponse<String> auditDeposit(Long id, Boolean approved, String opinion) {
        DepositManagement depositManagement = this.getById(id);
        if (depositManagement == null) {
            return ApiResponse.error("保证金记录不存在");
        }
        
        depositManagement.setStatus(approved ? "1" : "2");
        depositManagement.setAuditOpinion(opinion);
        depositManagement.setAuditTime(LocalDateTime.now());
        depositManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(depositManagement);
        
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<String> applyRefund(Long merchantId, String reason) {
        LambdaQueryWrapper<DepositManagement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DepositManagement::getMerchantId, merchantId)
                .eq(DepositManagement::getStatus, "1")
                .orderByDesc(DepositManagement::getCreatedAt);
        
        DepositManagement depositManagement = this.getOne(wrapper);
        if (depositManagement == null) {
            return ApiResponse.error("未找到有效的保证金记录");
        }
        
        DepositManagement refundRecord = new DepositManagement();
        refundRecord.setMerchantId(merchantId);
        refundRecord.setAmount(-depositManagement.getAmount());
        refundRecord.setType(2);
        refundRecord.setStatus("0");
        refundRecord.setRefundReason(reason);
        refundRecord.setCreatedAt(LocalDateTime.now());
        refundRecord.setUpdatedAt(LocalDateTime.now());
        
        this.save(refundRecord);
        
        return ApiResponse.success("保证金退还申请已提交");
    }

    @Override
    public ApiResponse<String> refundDeposit(Long id, Double refundAmount, String transactionNo) {
        DepositManagement depositManagement = this.getById(id);
        if (depositManagement == null) {
            return ApiResponse.error("保证金记录不存在");
        }
        
        depositManagement.setStatus("3");
        depositManagement.setRefundAmount(refundAmount);
        depositManagement.setRefundTransactionNo(transactionNo);
        depositManagement.setRefundTime(LocalDateTime.now());
        depositManagement.setUpdatedAt(LocalDateTime.now());
        
        this.updateById(depositManagement);
        
        return ApiResponse.success("保证金退还成功");
    }

    @Override
    public ApiResponse<Double> getDepositBalance(Long merchantId) {
        LambdaQueryWrapper<DepositManagement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DepositManagement::getMerchantId, merchantId)
                .eq(DepositManagement::getStatus, 1);
        List<DepositManagement> list = this.list(wrapper);
        
        double balance = list.stream()
                .mapToDouble(DepositManagement::getAmount)
                .sum();
        
        return ApiResponse.success(Math.round(balance * 100.0) / 100.0);
    }

    @Override
    public ApiResponse<List<DepositManagement>> getPendingDeposits() {
        LambdaQueryWrapper<DepositManagement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DepositManagement::getStatus, 0)
                .orderByAsc(DepositManagement::getCreatedAt);
        List<DepositManagement> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> getDepositManagementPage(Long merchantId, Integer depositType, Integer paymentStatus, Integer pageNum, Integer pageSize) {
        Page<DepositManagement> page = new Page<>(pageNum, pageSize);
        LambdaQueryWrapper<DepositManagement> wrapper = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            wrapper.eq(DepositManagement::getMerchantId, merchantId);
        }
        if (depositType != null) {
            wrapper.eq(DepositManagement::getDepositType, depositType);
        }
        if (paymentStatus != null) {
            wrapper.eq(DepositManagement::getPaymentStatus, paymentStatus);
        }
        wrapper.orderByDesc(DepositManagement::getCreatedAt);
        Page<DepositManagement> resultPage = this.page(page, wrapper);
        Map<String, Object> response = new HashMap<>();
        response.put("list", resultPage.getRecords());
        response.put("total", resultPage.getTotal());
        response.put("pageNum", pageNum);
        response.put("pageSize", pageSize);
        return ApiResponse.success(response);
    }

    @Override
    public ApiResponse<DepositManagement> getDepositManagementDetail(Long id) {
        DepositManagement dm = this.getById(id);
        if (dm == null) {
            return ApiResponse.error("保证金记录不存在");
        }
        return ApiResponse.success(dm);
    }

    @Override
    public ApiResponse<DepositManagement> createDepositManagement(DepositManagement depositManagement) {
        depositManagement.setCreatedAt(LocalDateTime.now());
        depositManagement.setUpdatedAt(LocalDateTime.now());
        this.save(depositManagement);
        return ApiResponse.success(depositManagement);
    }

    @Override
    public ApiResponse<DepositManagement> updateDepositManagement(DepositManagement depositManagement) {
        depositManagement.setUpdatedAt(LocalDateTime.now());
        this.updateById(depositManagement);
        return ApiResponse.success(depositManagement);
    }

    @Override
    public ApiResponse<String> deleteDepositManagement(Long id) {
        this.removeById(id);
        return ApiResponse.success("删除成功");
    }

    @Override
    public ApiResponse<String> confirmPayment(Long id, String paymentVoucher) {
        DepositManagement dm = this.getById(id);
        if (dm == null) {
            return ApiResponse.error("保证金记录不存在");
        }
        dm.setPaymentStatus(2);
        dm.setPaymentVoucher(paymentVoucher);
        dm.setUpdatedAt(LocalDateTime.now());
        this.updateById(dm);
        return ApiResponse.success("缴纳已确认");
    }

    @Override
    public ApiResponse<String> auditRefund(Long id, Boolean approved, String opinion) {
        DepositManagement dm = this.getById(id);
        if (dm == null) {
            return ApiResponse.error("保证金记录不存在");
        }
        dm.setStatus(approved ? "1" : "2");
        dm.setAuditOpinion(opinion);
        dm.setAuditTime(LocalDateTime.now());
        dm.setUpdatedAt(LocalDateTime.now());
        this.updateById(dm);
        return ApiResponse.success(approved ? "审核通过" : "审核驳回");
    }

    @Override
    public ApiResponse<String> deductDeposit(Long id, Double amount, String reason) {
        DepositManagement dm = this.getById(id);
        if (dm == null) {
            return ApiResponse.error("保证金记录不存在");
        }
        dm.setStatus("4");
        dm.setDeductReason(reason);
        dm.setUpdatedAt(LocalDateTime.now());
        this.updateById(dm);
        return ApiResponse.success("保证金已扣除");
    }

    @Override
    public ApiResponse<List<DepositManagement>> getInsufficientDeposits() {
        LambdaQueryWrapper<DepositManagement> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DepositManagement::getPaymentStatus, 0);
        List<DepositManagement> list = this.list(wrapper);
        return ApiResponse.success(list);
    }

    @Override
    public ApiResponse<Map<String, Object>> getDepositStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("total", this.count());
        stats.put("paid", this.count(new LambdaQueryWrapper<DepositManagement>().eq(DepositManagement::getPaymentStatus, 2)));
        stats.put("pending", this.count(new LambdaQueryWrapper<DepositManagement>().eq(DepositManagement::getPaymentStatus, 0)));
        stats.put("refunded", this.count(new LambdaQueryWrapper<DepositManagement>().eq(DepositManagement::getPaymentStatus, 3)));
        return ApiResponse.success(stats);
    }
}
