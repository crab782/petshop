package com.petshop.finance.service;

import com.petshop.finance.entity.InstallmentRepayment;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * 分期还款服务接口
 */
public interface InstallmentRepaymentService {

    /**
     * 根据ID查询还款记录
     *
     * @param id 还款记录ID
     * @return 还款记录
     */
    InstallmentRepayment findById(Integer id);

    /**
     * 根据分期订单ID查询还款计划
     *
     * @param orderId 分期订单ID
     * @return 还款计划列表
     */
    List<InstallmentRepayment> findByOrderId(Integer orderId);

    /**
     * 根据分期订单ID和还款期号查询还款记录
     *
     * @param orderId 分期订单ID
     * @param repaymentNo 还款期号
     * @return 还款记录
     */
    InstallmentRepayment findByOrderIdAndRepaymentNo(Integer orderId, Integer repaymentNo);

    /**
     * 创建还款记录
     *
     * @param repayment 还款记录
     * @return 创建后的还款记录
     */
    InstallmentRepayment create(InstallmentRepayment repayment);

    /**
     * 执行还款操作
     *
     * @param orderId 分期订单ID
     * @param repaymentNo 还款期号
     * @param amount 还款金额
     * @return 还款记录
     */
    InstallmentRepayment repay(Integer orderId, Integer repaymentNo, BigDecimal amount);

    /**
     * 查询逾期的还款记录
     *
     * @return 逾期的还款记录列表
     */
    List<InstallmentRepayment> findOverdueRepayments();

    /**
     * 更新逾期状态
     *
     * @param id 还款记录ID
     * @return 更新后的还款记录
     */
    InstallmentRepayment updateOverdueStatus(Integer id);

    /**
     * 批量更新逾期状态
     *
     * @return 更新的记录数量
     */
    int batchUpdateOverdueStatus();

    /**
     * 计算逾期费用
     *
     * @param repaymentAmount 还款金额
     * @param overdueDays 逾期天数
     * @return 逾期费用
     */
    BigDecimal calculateOverdueFee(BigDecimal repaymentAmount, Integer overdueDays);

    /**
     * 查询用户的所有待还款记录
     *
     * @param userId 用户ID
     * @return 待还款记录列表
     */
    List<InstallmentRepayment> findPendingRepaymentsByUserId(Integer userId);

    /**
     * 统计分期订单的已还款金额
     *
     * @param orderId 分期订单ID
     * @return 已还款金额
     */
    BigDecimal sumPaidAmount(Integer orderId);

    /**
     * 统计分期订单的逾期金额
     *
     * @param orderId 分期订单ID
     * @return 逾期金额
     */
    BigDecimal sumOverdueAmount(Integer orderId);

    /**
     * 获取下一期待还款信息
     *
     * @param orderId 分期订单ID
     * @return 下一期还款信息
     */
    NextRepaymentInfo getNextRepayment(Integer orderId);

    /**
     * 下一期还款信息
     */
    class NextRepaymentInfo {
        private Integer repaymentNo;
        private BigDecimal repaymentAmount;
        private LocalDate dueDate;
        private Integer overdueDays;
        private BigDecimal overdueFee;

        public Integer getRepaymentNo() {
            return repaymentNo;
        }

        public void setRepaymentNo(Integer repaymentNo) {
            this.repaymentNo = repaymentNo;
        }

        public BigDecimal getRepaymentAmount() {
            return repaymentAmount;
        }

        public void setRepaymentAmount(BigDecimal repaymentAmount) {
            this.repaymentAmount = repaymentAmount;
        }

        public LocalDate getDueDate() {
            return dueDate;
        }

        public void setDueDate(LocalDate dueDate) {
            this.dueDate = dueDate;
        }

        public Integer getOverdueDays() {
            return overdueDays;
        }

        public void setOverdueDays(Integer overdueDays) {
            this.overdueDays = overdueDays;
        }

        public BigDecimal getOverdueFee() {
            return overdueFee;
        }

        public void setOverdueFee(BigDecimal overdueFee) {
            this.overdueFee = overdueFee;
        }
    }
}
