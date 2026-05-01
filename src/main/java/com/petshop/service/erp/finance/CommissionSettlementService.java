package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.erp.finance.CommissionSettlement;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 佣金结算管理 Service 接口
 */
public interface CommissionSettlementService extends IService<CommissionSettlement> {

    /**
     * 分页查询佣金结算记录
     *
     * @param merchantId 商家 ID
     * @param status     结算状态
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @param pageNum    页码
     * @param pageSize   每页大小
     * @return 佣金结算记录分页数据
     */
    ApiResponse<Map<String, Object>> getCommissionSettlementPage(Long merchantId, Integer status, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize);

    /**
     * 查询佣金结算详情
     *
     * @param id 结算记录 ID
     * @return 佣金结算详情
     */
    ApiResponse<CommissionSettlement> getCommissionSettlementDetail(Long id);

    /**
     * 创建佣金结算记录
     *
     * @param commissionSettlement 佣金结算信息
     * @return 创建的佣金结算记录
     */
    ApiResponse<CommissionSettlement> createCommissionSettlement(CommissionSettlement commissionSettlement);

    /**
     * 申请结算
     *
     * @param merchantId  商家 ID
     * @param amount      结算金额
     * @param orderCount  订单数量
     * @param remark      备注
     * @return 申请结果
     */
    ApiResponse<String> applySettlement(Long merchantId, Double amount, Integer orderCount, String remark);

    /**
     * 审核结算
     *
     * @param id       结算记录 ID
     * @param approved 是否批准
     * @param opinion  审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditSettlement(Long id, Boolean approved, String opinion);

    /**
     * 确认打款
     *
     * @param id             结算记录 ID
     * @param transactionNo  交易流水号
     * @return 确认结果
     */
    ApiResponse<String> confirmPayment(Long id, String transactionNo);

    /**
     * 查询待审核结算列表
     *
     * @return 待审核结算列表
     */
    ApiResponse<List<CommissionSettlement>> getPendingSettlements();

    /**
     * 统计商家待结算金额
     *
     * @param merchantId 商家 ID
     * @return 待结算金额
     */
    ApiResponse<Double> getPendingSettlementAmount(Long merchantId);

    /**
     * 查询商家结算历史
     *
     * @param merchantId 商家 ID
     * @return 结算历史
     */
    ApiResponse<List<CommissionSettlement>> getMerchantSettlementHistory(Long merchantId);

    /**
     * 更新佣金结算记录
     *
     * @param commissionSettlement 佣金结算信息
     * @return 更新结果
     */
    ApiResponse<CommissionSettlement> updateCommissionSettlement(CommissionSettlement commissionSettlement);

    /**
     * 删除佣金结算记录
     *
     * @param id 结算记录 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteCommissionSettlement(Long id);

    /**
     * 执行结算打款
     *
     * @param id              结算记录 ID
     * @param transferVoucher 转账凭证
     * @return 执行结果
     */
    ApiResponse<String> executeSettlement(Long id, String transferVoucher);

    /**
     * 获取结算统计数据
     *
     * @param merchantId 商家 ID
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getSettlementStatistics(Long merchantId, LocalDate startDate, LocalDate endDate);
}
