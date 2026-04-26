package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.DistributionRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface DistributionRecordMapper extends BaseMapper<DistributionRecord> {

    /**
     * 根据分销流水号查询记录
     *
     * @param distributionNo 分销流水号
     * @return 分销记录
     */
    DistributionRecord selectByDistributionNo(@Param("distributionNo") String distributionNo);

    /**
     * 根据订单 ID 查询分销记录列表
     *
     * @param orderId 订单 ID
     * @return 分销记录列表
     */
    List<DistributionRecord> selectByOrderId(@Param("orderId") Integer orderId);

    /**
     * 查询分销商的分销记录列表
     *
     * @param distributorId 分销商 ID
     * @param settlementStatus 结算状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 分销记录列表
     */
    List<DistributionRecord> selectDistributorRecords(
            @Param("distributorId") Integer distributorId,
            @Param("settlementStatus") String settlementStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计分销佣金总额
     *
     * @param distributorId 分销商 ID
     * @param settlementStatus 结算状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 佣金统计信息
     */
    Map<String, Object> statisticsCommissionAmount(
            @Param("distributorId") Integer distributorId,
            @Param("settlementStatus") String settlementStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计分销订单数量
     *
     * @param distributorId 分销商 ID
     * @param settlementStatus 结算状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 订单数量
     */
    Long countDistributionOrders(
            @Param("distributorId") Integer distributorId,
            @Param("settlementStatus") String settlementStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待结算的分销记录
     *
     * @param distributorId 分销商 ID
     * @return 待结算分销记录列表
     */
    List<DistributionRecord> selectPendingSettlementRecords(@Param("distributorId") Integer distributorId);

    /**
     * 查询待支付的分销记录
     *
     * @param distributorId 分销商 ID
     * @return 待支付分销记录列表
     */
    List<DistributionRecord> selectPendingPaymentRecords(@Param("distributorId") Integer distributorId);

    /**
     * 更新结算状态
     *
     * @param id 记录 ID
     * @param settlementStatus 新结算状态
     * @param settlementTime 结算时间
     * @return 影响行数
     */
    int updateSettlementStatus(
            @Param("id") Integer id,
            @Param("settlementStatus") String settlementStatus,
            @Param("settlementTime") LocalDateTime settlementTime);

    /**
     * 更新支付状态
     *
     * @param id 记录 ID
     * @param paymentStatus 新支付状态
     * @param paymentTime 支付时间
     * @param paymentNo 支付流水号
     * @return 影响行数
     */
    int updatePaymentStatus(
            @Param("id") Integer id,
            @Param("paymentStatus") String paymentStatus,
            @Param("paymentTime") LocalDateTime paymentTime,
            @Param("paymentNo") String paymentNo);

    /**
     * 批量插入分销记录
     *
     * @param records 分销记录列表
     * @return 影响行数
     */
    int batchInsert(@Param("records") List<DistributionRecord> records);

    /**
     * 按日期分组统计佣金
     *
     * @param distributorId 分销商 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 日期分组统计列表
     */
    List<Map<String, Object>> groupCommissionByDate(
            @Param("distributorId") Integer distributorId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询分销记录详情，包含订单信息
     *
     * @param id 记录 ID
     * @return 分销记录详情
     */
    DistributionRecord selectRecordWithOrder(@Param("id") Integer id);

    /**
     * 统计各级分销商佣金
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 各级分销商佣金统计
     */
    List<Map<String, Object>> statisticsCommissionByLevel(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询分销商累计佣金
     *
     * @param distributorId 分销商 ID
     * @return 累计佣金
     */
    BigDecimal sumDistributorCommission(@Param("distributorId") Integer distributorId);

    /**
     * 查询分销记录列表（分页）
     *
     * @param distributorId 分销商 ID
     * @param paymentStatus 支付状态
     * @param offset 偏移量
     * @param limit 限制数量
     * @return 分销记录列表
     */
    List<DistributionRecord> selectRecordList(
            @Param("distributorId") Integer distributorId,
            @Param("paymentStatus") String paymentStatus,
            @Param("offset") Integer offset,
            @Param("limit") Integer limit);

    /**
     * 查询今日新增分销记录数
     *
     * @param distributorId 分销商 ID
     * @return 今日新增记录数
     */
    Long countTodayRecords(@Param("distributorId") Integer distributorId);

    /**
     * 查询本月分销佣金总额
     *
     * @param distributorId 分销商 ID
     * @return 本月佣金总额
     */
    BigDecimal sumMonthCommission(@Param("distributorId") Integer distributorId);
}
