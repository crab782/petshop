package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.DepositManagement;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 保证金管理 Service 接口
 */
public interface DepositManagementService extends IService<DepositManagement> {

    /**
     * 分页查询保证金记录
     *
     * @param merchantId 商家 ID
     * @param status     状态
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 保证金记录分页数据
     */
    ApiResponse<Map<String, Object>> getDepositPage(Long merchantId, Integer status, Integer pageNum, Integer pageSize);

    /**
     * 查询保证金详情
     *
     * @param id 保证金记录 ID
     * @return 保证金详情
     */
    ApiResponse<DepositManagement> getDepositDetail(Long id);

    /**
     * 创建保证金记录
     *
     * @param depositManagement 保证金信息
     * @return 创建的保证金记录
     */
    ApiResponse<DepositManagement> createDeposit(DepositManagement depositManagement);

    /**
     * 缴纳保证金
     *
     * @param merchantId  商家 ID
     * @param amount      金额
     * @param paymentType 支付方式
     * @param transactionNo 交易流水号
     * @return 缴纳结果
     */
    ApiResponse<String> payDeposit(Long merchantId, Double amount, String paymentType, String transactionNo);

    /**
     * 审核保证金
     *
     * @param id       保证金记录 ID
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditDeposit(Long id, Boolean approved, String opinion);

    /**
     * 申请退还保证金
     *
     * @param merchantId 商家 ID
     * @param reason     退还原因
     * @return 申请结果
     */
    ApiResponse<String> applyRefund(Long merchantId, String reason);

    /**
     * 退还保证金
     *
     * @param id             保证金记录 ID
     * @param refundAmount   退还金额
     * @param transactionNo  交易流水号
     * @return 退还结果
     */
    ApiResponse<String> refundDeposit(Long id, Double refundAmount, String transactionNo);

    /**
     * 查询商家保证金余额
     *
     * @param merchantId 商家 ID
     * @return 保证金余额
     */
    ApiResponse<Double> getDepositBalance(Long merchantId);

    /**
     * 查询待审核保证金列表
     *
     * @return 待审核保证金列表
     */
    ApiResponse<List<DepositManagement>> getPendingDeposits();

    /**
     * 分页查询保证金管理
     */
    ApiResponse<Map<String, Object>> getDepositManagementPage(Long merchantId, Integer depositType, Integer paymentStatus, Integer pageNum, Integer pageSize);

    /**
     * 查询保证金管理详情
     */
    ApiResponse<DepositManagement> getDepositManagementDetail(Long id);

    /**
     * 创建保证金管理
     */
    ApiResponse<DepositManagement> createDepositManagement(DepositManagement depositManagement);

    /**
     * 更新保证金管理
     */
    ApiResponse<DepositManagement> updateDepositManagement(DepositManagement depositManagement);

    /**
     * 删除保证金管理
     */
    ApiResponse<String> deleteDepositManagement(Long id);

    /**
     * 确认缴纳
     */
    ApiResponse<String> confirmPayment(Long id, String paymentVoucher);

    /**
     * 审核退还
     */
    ApiResponse<String> auditRefund(Long id, Boolean approved, String opinion);

    /**
     * 扣除保证金
     */
    ApiResponse<String> deductDeposit(Long id, Double amount, String reason);

    /**
     * 查询保证金不足商家
     */
    ApiResponse<List<DepositManagement>> getInsufficientDeposits();

    /**
     * 统计保证金数据
     */
    ApiResponse<Map<String, Object>> getDepositStatistics();
}
