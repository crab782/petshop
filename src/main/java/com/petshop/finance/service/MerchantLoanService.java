package com.petshop.finance.service;

import com.petshop.finance.entity.MerchantLoan;
import com.petshop.finance.entity.MerchantLoanRepayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 商户贷款服务接口
 * 提供贷款的业务逻辑操作
 */
public interface MerchantLoanService {

    /**
     * 根据ID查询贷款
     *
     * @param id 贷款ID
     * @return 贷款信息
     */
    MerchantLoan findById(Integer id);

    /**
     * 根据贷款编号查询贷款
     *
     * @param loanNo 贷款编号
     * @return 贷款信息
     */
    MerchantLoan findByLoanNo(String loanNo);

    /**
     * 根据商户ID查询贷款列表
     *
     * @param merchantId 商户ID
     * @return 贷款列表
     */
    List<MerchantLoan> findByMerchantId(Integer merchantId);

    /**
     * 分页查询商户的贷款
     *
     * @param merchantId 商户ID
     * @param pageable   分页参数
     * @return 分页结果
     */
    Page<MerchantLoan> findByMerchantId(Integer merchantId, Pageable pageable);

    /**
     * 搜索贷款
     *
     * @param merchantId 商户ID（可选）
     * @param status     贷款状态（可选）
     * @param loanNo     贷款编号（可选）
     * @param pageable   分页参数
     * @return 分页结果
     */
    Page<MerchantLoan> searchLoans(
            Integer merchantId,
            String status,
            String loanNo,
            Pageable pageable);

    /**
     * 发放贷款
     *
     * @param applicationId 申请ID
     * @return 发放后的贷款信息
     */
    MerchantLoan disburse(Integer applicationId);

    /**
     * 生成还款计划
     *
     * @param loanId 贷款ID
     * @return 还款计划列表
     */
    List<MerchantLoanRepayment> generateRepaymentPlan(Integer loanId);

    /**
     * 获取贷款详情（包含还款计划）
     *
     * @param loanId 贷款ID
     * @return 贷款详情
     */
    Map<String, Object> getLoanDetail(Integer loanId);

    /**
     * 获取还款计划
     *
     * @param loanId 贷款ID
     * @return 还款计划列表
     */
    List<MerchantLoanRepayment> getRepaymentPlan(Integer loanId);

    /**
     * 还款操作
     *
     * @param loanId      贷款ID
     * @param amount      还款金额
     * @param repaymentNo 还款期数
     * @return 还款记录
     */
    MerchantLoanRepayment repay(Integer loanId, BigDecimal amount, Integer repaymentNo);

    /**
     * 提前还款
     *
     * @param loanId 贷款ID
     * @param amount 还款金额
     * @return 还款记录
     */
    MerchantLoanRepayment prepay(Integer loanId, BigDecimal amount);

    /**
     * 更新贷款状态
     *
     * @param id     贷款ID
     * @param status 新状态
     * @return 更新后的贷款
     */
    MerchantLoan updateStatus(Integer id, String status);

    /**
     * 获取商户贷款统计
     *
     * @param merchantId 商户ID
     * @return 统计信息
     */
    Map<String, Object> getMerchantLoanStats(Integer merchantId);

    /**
     * 获取即将到期的贷款
     *
     * @param days 天数
     * @return 贷款列表
     */
    List<MerchantLoan> getUpcomingDueLoans(Integer days);

    /**
     * 获取逾期贷款
     *
     * @return 逾期贷款列表
     */
    List<MerchantLoan> getOverdueLoans();

    /**
     * 计算提前还款金额
     *
     * @param loanId 贷款ID
     * @return 提前还款金额
     */
    BigDecimal calculatePrepaymentAmount(Integer loanId);

    /**
     * 检查并更新逾期状态
     */
    void checkAndUpdateOverdueStatus();
}
