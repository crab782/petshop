package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.CollectionRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * 催收记录 Mapper 接口
 */
@Mapper
public interface CollectionRecordMapper extends BaseMapper<CollectionRecord> {

    /**
     * 根据用户ID查询催收记录
     */
    @Select("SELECT * FROM collection_record WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<CollectionRecord> selectByUserId(@Param("userId") Integer userId);

    /**
     * 根据商家ID查询催收记录
     */
    @Select("SELECT * FROM collection_record WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<CollectionRecord> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据催收状态查询记录
     */
    @Select("SELECT * FROM collection_record WHERE collection_status = #{status} ORDER BY created_at DESC")
    List<CollectionRecord> selectByStatus(@Param("status") String status);

    /**
     * 根据催收方式查询记录
     */
    @Select("SELECT * FROM collection_record WHERE collection_method = #{method} ORDER BY created_at DESC")
    List<CollectionRecord> selectByMethod(@Param("method") String method);

    /**
     * 根据贷款类型和贷款ID查询催收记录
     */
    @Select("SELECT * FROM collection_record WHERE loan_type = #{loanType} AND loan_id = #{loanId} ORDER BY created_at DESC")
    List<CollectionRecord> selectByLoan(@Param("loanType") String loanType, @Param("loanId") Integer loanId);

    /**
     * 根据催收员ID查询催收记录
     */
    @Select("SELECT * FROM collection_record WHERE collector_id = #{collectorId} ORDER BY created_at DESC")
    List<CollectionRecord> selectByCollectorId(@Param("collectorId") Integer collectorId);

    /**
     * 查询逾期天数超过指定天数的催收记录
     */
    @Select("SELECT * FROM collection_record WHERE overdue_days > #{days} ORDER BY overdue_days DESC")
    List<CollectionRecord> selectByOverdueDaysAbove(@Param("days") Integer days);

    /**
     * 查询逾期金额超过指定金额的催收记录
     */
    @Select("SELECT * FROM collection_record WHERE overdue_amount > #{amount} ORDER BY overdue_amount DESC")
    List<CollectionRecord> selectByOverdueAmountAbove(@Param("amount") BigDecimal amount);

    /**
     * 查询承诺还款日期在指定日期之前的催收记录
     */
    @Select("SELECT * FROM collection_record WHERE promised_payment_date < #{date} AND collection_status != 'completed' ORDER BY promised_payment_date ASC")
    List<CollectionRecord> selectOverduePromisedPayments(@Param("date") LocalDate date);

    /**
     * 统计指定状态的催收记录数量
     */
    @Select("SELECT COUNT(*) FROM collection_record WHERE collection_status = #{status}")
    int countByStatus(@Param("status") String status);

    /**
     * 统计指定用户的催收记录数量
     */
    @Select("SELECT COUNT(*) FROM collection_record WHERE user_id = #{userId}")
    int countByUserId(@Param("userId") Integer userId);

    /**
     * 统计指定商家的催收记录数量
     */
    @Select("SELECT COUNT(*) FROM collection_record WHERE merchant_id = #{merchantId}")
    int countByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 计算指定用户的总逾期金额
     */
    @Select("SELECT COALESCE(SUM(overdue_amount), 0) FROM collection_record WHERE user_id = #{userId} AND collection_status != 'completed'")
    BigDecimal sumOverdueAmountByUserId(@Param("userId") Integer userId);

    /**
     * 计算指定商家的总逾期金额
     */
    @Select("SELECT COALESCE(SUM(overdue_amount), 0) FROM collection_record WHERE merchant_id = #{merchantId} AND collection_status != 'completed'")
    BigDecimal sumOverdueAmountByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 查询需要催收提醒的记录（承诺还款日期即将到期）
     */
    @Select("SELECT * FROM collection_record WHERE promised_payment_date BETWEEN #{startDate} AND #{endDate} AND collection_status IN ('pending', 'in_progress') ORDER BY promised_payment_date ASC")
    List<CollectionRecord> selectUpcomingPromisedPayments(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
