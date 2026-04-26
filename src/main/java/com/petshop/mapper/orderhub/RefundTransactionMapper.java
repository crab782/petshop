package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.RefundTransaction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface RefundTransactionMapper extends BaseMapper<RefundTransaction> {

    /**
     * 根据交易流水号查询退款交易
     *
     * @param transactionNo 交易流水号
     * @return 退款交易
     */
    RefundTransaction selectByTransactionNo(@Param("transactionNo") String transactionNo);

    /**
     * 根据退款申请 ID 查询退款交易
     *
     * @param refundApplicationId 退款申请 ID
     * @return 退款交易
     */
    RefundTransaction selectByRefundApplicationId(@Param("refundApplicationId") Integer refundApplicationId);

    /**
     * 查询用户的退款交易列表
     *
     * @param userId 用户 ID
     * @param refundStatus 退款状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款交易列表
     */
    List<RefundTransaction> selectUserRefundTransactions(
            @Param("userId") Integer userId,
            @Param("refundStatus") String refundStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询商家的退款交易列表
     *
     * @param merchantId 商家 ID
     * @param refundStatus 退款状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款交易列表
     */
    List<RefundTransaction> selectMerchantRefundTransactions(
            @Param("merchantId") Integer merchantId,
            @Param("refundStatus") String refundStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计退款总金额
     *
     * @param merchantId 商家 ID
     * @param refundStatus 退款状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款总金额
     */
    BigDecimal sumRefundAmount(
            @Param("merchantId") Integer merchantId,
            @Param("refundStatus") String refundStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计退款交易次数
     *
     * @param merchantId 商家 ID
     * @param refundStatus 退款状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款交易次数
     */
    Long countRefundTransactions(
            @Param("merchantId") Integer merchantId,
            @Param("refundStatus") String refundStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计手续费总额
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 手续费总额
     */
    BigDecimal sumHandlingFee(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按退款渠道统计
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 退款渠道统计列表
     */
    List<Map<String, Object>> statisticsByRefundChannel(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按支付方式统计
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 支付方式统计列表
     */
    List<Map<String, Object>> statisticsByPayMethod(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按日期分组统计退款金额
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 日期分组统计列表
     */
    List<Map<String, Object>> groupRefundByDate(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询退款交易详情，包含申请信息
     *
     * @param id 交易 ID
     * @return 退款交易详情
     */
    RefundTransaction selectTransactionWithApplication(@Param("id") Integer id);

    /**
     * 更新退款状态
     *
     * @param id 交易 ID
     * @param refundStatus 新退款状态
     * @param refundTime 退款时间
     * @return 影响行数
     */
    int updateRefundStatus(
            @Param("id") Integer id,
            @Param("refundStatus") String refundStatus,
            @Param("refundTime") LocalDateTime refundTime);

    /**
     * 查询失败的退款交易
     *
     * @param merchantId 商家 ID
     * @return 失败退款交易列表
     */
    List<RefundTransaction> selectFailedRefundTransactions(@Param("merchantId") Integer merchantId);

    /**
     * 批量插入退款交易
     *
     * @param transactions 退款交易列表
     * @return 影响行数
     */
    int batchInsert(@Param("transactions") List<RefundTransaction> transactions);

    /**
     * 查询退款交易列表（分页）
     *
     * @param merchantId 商家 ID
     * @param refundStatus 退款状态
     * @param offset 偏移量
     * @param limit 限制数量
     * @return 退款交易列表
     */
    List<RefundTransaction> selectTransactionList(
            @Param("merchantId") Integer merchantId,
            @Param("refundStatus") String refundStatus,
            @Param("offset") Integer offset,
            @Param("limit") Integer limit);

    /**
     * 查询今日退款交易数
     *
     * @param merchantId 商家 ID
     * @return 今日交易数
     */
    Long countTodayTransactions(@Param("merchantId") Integer merchantId);

    /**
     * 查询平均退款金额
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 平均退款金额
     */
    BigDecimal averageRefundAmount(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询最大退款金额
     *
     * @param merchantId 商家 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 最大退款金额
     */
    BigDecimal maxRefundAmount(
            @Param("merchantId") Integer merchantId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
