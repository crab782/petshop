package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.InstallmentRepayment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * 分期还款 Mapper 接口
 */
@Mapper
public interface InstallmentRepaymentMapper extends BaseMapper<InstallmentRepayment> {

    /**
     * 根据分期订单ID查询还款计划
     *
     * @param orderId 分期订单ID
     * @return 还款计划列表
     */
    @Select("SELECT * FROM installment_repayment WHERE order_id = #{orderId} ORDER BY repayment_no ASC")
    List<InstallmentRepayment> selectByOrderId(@Param("orderId") Integer orderId);

    /**
     * 根据分期订单ID和还款期号查询还款记录
     *
     * @param orderId 分期订单ID
     * @param repaymentNo 还款期号
     * @return 还款记录
     */
    @Select("SELECT * FROM installment_repayment WHERE order_id = #{orderId} AND repayment_no = #{repaymentNo}")
    InstallmentRepayment selectByOrderIdAndRepaymentNo(@Param("orderId") Integer orderId, @Param("repaymentNo") Integer repaymentNo);

    /**
     * 查询逾期的还款记录
     *
     * @param currentDate 当前日期
     * @return 逾期的还款记录列表
     */
    @Select("SELECT * FROM installment_repayment WHERE status = 'pending' AND due_date < #{currentDate}")
    List<InstallmentRepayment> selectOverdueRepayments(@Param("currentDate") LocalDate currentDate);

    /**
     * 根据分期订单ID统计已还款金额
     *
     * @param orderId 分期订单ID
     * @return 已还款金额
     */
    @Select("SELECT COALESCE(SUM(paid_amount), 0) FROM installment_repayment WHERE order_id = #{orderId} AND status = 'paid'")
    BigDecimal sumPaidAmountByOrderId(@Param("orderId") Integer orderId);

    /**
     * 根据分期订单ID统计逾期金额
     *
     * @param orderId 分期订单ID
     * @return 逾期金额
     */
    @Select("SELECT COALESCE(SUM(repayment_amount + overdue_fee), 0) FROM installment_repayment WHERE order_id = #{orderId} AND status = 'overdue'")
    BigDecimal sumOverdueAmountByOrderId(@Param("orderId") Integer orderId);

    /**
     * 更新还款状态
     *
     * @param id 还款记录ID
     * @param status 状态
     * @param paidAmount 已付金额
     * @param paidDate 支付日期
     * @return 更新行数
     */
    @Update("UPDATE installment_repayment SET status = #{status}, paid_amount = #{paidAmount}, paid_date = #{paidDate}, updated_at = NOW() WHERE id = #{id}")
    int updatePaymentStatus(@Param("id") Integer id, @Param("status") String status, 
                            @Param("paidAmount") BigDecimal paidAmount, @Param("paidDate") LocalDate paidDate);

    /**
     * 更新逾期信息
     *
     * @param id 还款记录ID
     * @param overdueDays 逾期天数
     * @param overdueFee 逾期费用
     * @return 更新行数
     */
    @Update("UPDATE installment_repayment SET overdue_days = #{overdueDays}, overdue_fee = #{overdueFee}, status = 'overdue', updated_at = NOW() WHERE id = #{id}")
    int updateOverdueInfo(@Param("id") Integer id, @Param("overdueDays") Integer overdueDays, @Param("overdueFee") BigDecimal overdueFee);

    /**
     * 查询用户的所有待还款记录
     *
     * @param userId 用户ID
     * @return 待还款记录列表
     */
    @Select("SELECT r.* FROM installment_repayment r " +
            "INNER JOIN installment_order o ON r.order_id = o.id " +
            "WHERE o.user_id = #{userId} AND r.status IN ('pending', 'overdue') " +
            "ORDER BY r.due_date ASC")
    List<InstallmentRepayment> selectPendingRepaymentsByUserId(@Param("userId") Integer userId);
}
