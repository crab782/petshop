package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.MerchantLoanRepayment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.util.List;

/**
 * 商户贷款还款记录 Mapper 接口
 * 提供还款记录的数据库操作
 */
@Mapper
public interface MerchantLoanRepaymentMapper extends BaseMapper<MerchantLoanRepayment> {

    /**
     * 根据贷款ID查询还款计划列表
     *
     * @param loanId 贷款ID
     * @return 还款计划列表
     */
    List<MerchantLoanRepayment> selectByLoanId(@Param("loanId") Integer loanId);

    /**
     * 根据贷款ID和期数查询还款记录
     *
     * @param loanId       贷款ID
     * @param repaymentNo  还款期数
     * @return 还款记录
     */
    MerchantLoanRepayment selectByLoanIdAndRepaymentNo(
            @Param("loanId") Integer loanId,
            @Param("repaymentNo") Integer repaymentNo);

    /**
     * 根据贷款ID和状态查询还款记录列表
     *
     * @param loanId 贷款ID
     * @param status 还款状态
     * @return 还款记录列表
     */
    List<MerchantLoanRepayment> selectByLoanIdAndStatus(
            @Param("loanId") Integer loanId,
            @Param("status") String status);

    /**
     * 统计贷款指定状态的还款数量
     *
     * @param loanId 贷款ID
     * @param status 还款状态
     * @return 还款数量
     */
    int countByLoanIdAndStatus(
            @Param("loanId") Integer loanId,
            @Param("status") String status);

    /**
     * 计算贷款已还款总额
     *
     * @param loanId 贷款ID
     * @return 已还款总额
     */
    BigDecimal sumPaidAmountByLoanId(@Param("loanId") Integer loanId);

    /**
     * 计算贷款逾期费用总额
     *
     * @param loanId 贷款ID
     * @return 逾期费用总额
     */
    BigDecimal sumOverdueFeeByLoanId(@Param("loanId") Integer loanId);

    /**
     * 查询逾期的还款记录列表
     *
     * @return 逾期还款记录列表
     */
    List<MerchantLoanRepayment> selectOverdueRepayments();

    /**
     * 查询即将到期的还款记录列表
     *
     * @param days 天数
     * @return 即将到期的还款记录列表
     */
    List<MerchantLoanRepayment> selectUpcomingDueRepayments(@Param("days") Integer days);

    /**
     * 获取贷款下一期待还款信息
     *
     * @param loanId 贷款ID
     * @return 下一期待还款信息
     */
    MerchantLoanRepayment selectNextPendingRepayment(@Param("loanId") Integer loanId);
}
