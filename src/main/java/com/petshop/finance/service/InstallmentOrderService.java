package com.petshop.finance.service;

import com.petshop.finance.entity.InstallmentOrder;
import com.petshop.finance.entity.InstallmentRepayment;
import com.petshop.finance.service.InstallmentPlanService.InstallmentCalculation;

import java.math.BigDecimal;
import java.util.List;

/**
 * 分期订单服务接口
 */
public interface InstallmentOrderService {

    /**
     * 根据ID查询分期订单
     *
     * @param id 分期订单ID
     * @return 分期订单
     */
    InstallmentOrder findById(Integer id);

    /**
     * 根据订单编号查询分期订单
     *
     * @param orderNo 订单编号
     * @return 分期订单
     */
    InstallmentOrder findByOrderNo(String orderNo);

    /**
     * 根据用户ID查询分期订单列表
     *
     * @param userId 用户ID
     * @return 分期订单列表
     */
    List<InstallmentOrder> findByUserId(Integer userId);

    /**
     * 根据用户ID和状态查询分期订单列表
     *
     * @param userId 用户ID
     * @param status 状态
     * @return 分期订单列表
     */
    List<InstallmentOrder> findByUserIdAndStatus(Integer userId, String status);

    /**
     * 根据商品订单ID查询分期订单
     *
     * @param productOrderId 商品订单ID
     * @return 分期订单
     */
    InstallmentOrder findByProductOrderId(Integer productOrderId);

    /**
     * 根据预约ID查询分期订单
     *
     * @param appointmentId 预约ID
     * @return 分期订单
     */
    InstallmentOrder findByAppointmentId(Integer appointmentId);

    /**
     * 创建分期订单
     *
     * @param userId 用户ID
     * @param productOrderId 商品订单ID（可选）
     * @param appointmentId 预约ID（可选）
     * @param planId 分期方案ID
     * @param totalAmount 总金额
     * @param downPayment 首付款
     * @param periods 分期期数
     * @return 创建后的分期订单
     */
    InstallmentOrder createOrder(Integer userId, Integer productOrderId, Integer appointmentId,
                                  Integer planId, BigDecimal totalAmount, BigDecimal downPayment, Integer periods);

    /**
     * 更新分期订单状态
     *
     * @param id 分期订单ID
     * @param status 状态
     * @return 更新后的分期订单
     */
    InstallmentOrder updateStatus(Integer id, String status);

    /**
     * 取消分期订单
     *
     * @param id 分期订单ID
     * @return 更新后的分期订单
     */
    InstallmentOrder cancelOrder(Integer id);

    /**
     * 获取分期订单的还款计划
     *
     * @param orderId 分期订单ID
     * @return 还款计划列表
     */
    List<InstallmentRepayment> getRepaymentPlan(Integer orderId);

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
     * 获取分期订单详情（包含还款计划）
     *
     * @param id 分期订单ID
     * @return 分期订单详情
     */
    InstallmentOrderDetail getOrderDetail(Integer id);

    /**
     * 统计用户的分期订单数量
     *
     * @param userId 用户ID
     * @return 订单数量
     */
    int countByUserId(Integer userId);

    /**
     * 统计用户指定状态的分期订单数量
     *
     * @param userId 用户ID
     * @param status 状态
     * @return 订单数量
     */
    int countByUserIdAndStatus(Integer userId, String status);

    /**
     * 分期订单详情
     */
    class InstallmentOrderDetail {
        private InstallmentOrder order;
        private List<InstallmentRepayment> repayments;
        private BigDecimal paidAmount;
        private BigDecimal remainingAmount;
        private Integer paidPeriods;
        private Integer remainingPeriods;

        public InstallmentOrder getOrder() {
            return order;
        }

        public void setOrder(InstallmentOrder order) {
            this.order = order;
        }

        public List<InstallmentRepayment> getRepayments() {
            return repayments;
        }

        public void setRepayments(List<InstallmentRepayment> repayments) {
            this.repayments = repayments;
        }

        public BigDecimal getPaidAmount() {
            return paidAmount;
        }

        public void setPaidAmount(BigDecimal paidAmount) {
            this.paidAmount = paidAmount;
        }

        public BigDecimal getRemainingAmount() {
            return remainingAmount;
        }

        public void setRemainingAmount(BigDecimal remainingAmount) {
            this.remainingAmount = remainingAmount;
        }

        public Integer getPaidPeriods() {
            return paidPeriods;
        }

        public void setPaidPeriods(Integer paidPeriods) {
            this.paidPeriods = paidPeriods;
        }

        public Integer getRemainingPeriods() {
            return remainingPeriods;
        }

        public void setRemainingPeriods(Integer remainingPeriods) {
            this.remainingPeriods = remainingPeriods;
        }
    }
}
