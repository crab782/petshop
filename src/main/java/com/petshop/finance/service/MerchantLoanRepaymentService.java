package com.petshop.finance.service;

import com.petshop.finance.entity.MerchantLoanRepayment;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 商户贷款还款服务接口
 * 提供还款记录的业务逻辑操作
 */
public interface MerchantLoanRepaymentService {

    /**
     * 根据ID查询还款记录
     *
     * @param id 还款记录ID
     * @return 还款记录
     */
    MerchantLoanRepayment findById(Integer id);

    /**
     * 根据贷款ID查询还款计划列表
     *
     * @param loanId 贷款ID
     * @return 还款计划列表
     */
    List<MerchantLoanRepayment> findByLoanId(Integer loanId);

    /**
     * 分页查询还款记录
     *
     * @param loanId   贷款ID
     * @param page     页码
     * @param size     每页大小
     * @return 分页结果
     */
    Page<MerchantLoanRepayment> findByLoanIdPage(Integer loanId, int page, int size);

    /**
     * 根据贷款ID和期数查询还款记录
     *
     * @param loanId       贷款ID
     * @param repaymentNo  还款期数
     * @return 还款记录
     */
    MerchantLoanRepayment findByLoanIdAndRepaymentNo(Integer loanId, Integer repaymentNo);

    /**
     * 根据状态查询还款记录列表
     *
     * @param loanId 贷款ID
     * @param status 还款状态
     * @return 还款记录列表
     */
    List<MerchantLoanRepayment> findByLoanIdAndStatus(Integer loanId, String status);

    /**
     * 获取下一期待还款信息
     *
     * @param loanId 贷款ID
     * @return 下一期待还款信息
     */
    MerchantLoanRepayment getNextPendingRepayment(Integer loanId);

    /**
     * 计算逾期罚息
     *
     * @param repaymentId 还款记录ID
     * @return 逾期罚息金额
     */
    BigDecimal calculateOverdueFee(Integer repaymentId);

    /**
     * 更新逾期状态
     *
     * @param repaymentId 还款记录ID
     * @return 更新后的还款记录
     */
    MerchantLoanRepayment updateOverdueStatus(Integer repaymentId);

    /**
     * 批量更新逾期状态
     *
     * @return 更新的记录数
     */
    int batchUpdateOverdueStatus();

    /**
     * 获取逾期还款记录列表
     *
     * @return 逾期还款记录列表
     */
    List<MerchantLoanRepayment> getOverdueRepayments();

    /**
     * 获取即将到期的还款记录列表
     *
     * @param days 天数
     * @return 即将到期的还款记录列表
     */
    List<MerchantLoanRepayment> getUpcomingDueRepayments(Integer days);

    /**
     * 获取还款统计
     *
     * @param loanId 贷款ID
     * @return 统计信息
     */
    Map<String, Object> getRepaymentStats(Integer loanId);

    /**
     * 计算贷款已还款总额
     *
     * @param loanId 贷款ID
     * @return 已还款总额
     */
    BigDecimal getTotalPaidAmount(Integer loanId);

    /**
     * 计算贷款剩余还款总额
     *
     * @param loanId 贷款ID
     * @return 剩余还款总额
     */
    BigDecimal getRemainingAmount(Integer loanId);

    /**
     * 获取商户还款记录列表
     *
     * @param merchantId 商户ID
     * @param page       页码
     * @param size       每页大小
     * @return 分页结果
     */
    Page<MerchantLoanRepayment> getMerchantRepayments(Integer merchantId, int page, int size);

    /**
     * 获取商户还款统计
     *
     * @param merchantId 商户ID
     * @return 统计信息
     */
    Map<String, Object> getMerchantRepaymentStats(Integer merchantId);
}
