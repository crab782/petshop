package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.RefundManagement;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 退款管理 Service 接口
 */
public interface RefundManagementService extends IService<RefundManagement> {

    /**
     * 分页查询退款记录
     *
     * @param orderId    订单 ID
     * @param status     退款状态
     * @param refundType 退款类型
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 退款记录分页数据
     */
    ApiResponse<Map<String, Object>> getRefundPage(Long orderId, Integer status, Integer refundType, Integer pageNum, Integer pageSize);

    /**
     * 分页查询退款记录（管理端）
     */
    ApiResponse<Map<String, Object>> getRefundManagementPage(Long orderId, Integer orderType, Integer refundType, Integer refundStatus, Integer platformIntervention, Integer pageNum, Integer pageSize);

    /**
     * 查询退款详情
     *
     * @param id 退款记录 ID
     * @return 退款详情
     */
    ApiResponse<RefundManagement> getRefundDetail(Long id);

    /**
     * 查询退款详情（管理端）
     */
    ApiResponse<RefundManagement> getRefundManagementDetail(Long id);

    /**
     * 创建退款记录
     *
     * @param refundManagement 退款信息
     * @return 创建的退款记录
     */
    ApiResponse<RefundManagement> createRefund(RefundManagement refundManagement);

    /**
     * 创建退款记录（管理端）
     */
    ApiResponse<RefundManagement> createRefundManagement(RefundManagement refundManagement);

    /**
     * 更新退款记录
     */
    ApiResponse<RefundManagement> updateRefundManagement(RefundManagement refundManagement);

    /**
     * 删除退款记录
     */
    ApiResponse<String> deleteRefundManagement(Long id);

    /**
     * 申请退款
     *
     * @param orderId     订单 ID
     * @param userId      用户 ID
     * @param amount      退款金额
     * @param reason      退款原因
     * @param refundType  退款类型：1-服务退款，2-商品退款
     * @return 申请结果
     */
    ApiResponse<String> applyRefund(Long orderId, Long userId, Double amount, String reason, Integer refundType);

    /**
     * 审核退款
     *
     * @param id       退款记录 ID
     * @param approved 是否批准
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditRefund(Long id, Boolean approved, String opinion);

    /**
     * 平台审核通过
     */
    ApiResponse<String> platformApprove(Long id, String opinion);

    /**
     * 平台审核拒绝
     */
    ApiResponse<String> platformReject(Long id, String reason);

    /**
     * 平台介入处理
     */
    ApiResponse<String> platformIntervene(Long id, String opinion);

    /**
     * 确认退款
     *
     * @param id             退款记录 ID
     * @param transactionNo  交易流水号
     * @return 确认结果
     */
    ApiResponse<String> confirmRefund(Long id, String transactionNo);

    /**
     * 执行退款
     */
    ApiResponse<String> executeRefund(Long id);

    /**
     * 拒绝退款
     *
     * @param id       退款记录 ID
     * @param reason   拒绝原因
     * @return 拒绝结果
     */
    ApiResponse<String> rejectRefund(Long id, String reason);

    /**
     * 查询待审核退款列表
     *
     * @return 待审核退款列表
     */
    ApiResponse<List<RefundManagement>> getPendingRefunds();

    /**
     * 统计退款金额
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 退款总金额
     */
    ApiResponse<Double> getTotalRefundAmount(LocalDate startDate, LocalDate endDate);

    /**
     * 查询用户退款历史
     *
     * @param userId 用户 ID
     * @return 退款历史
     */
    ApiResponse<List<RefundManagement>> getUserRefundHistory(Long userId);

    /**
     * 获取退款统计
     */
    ApiResponse<Map<String, Object>> getRefundStatistics();
}
