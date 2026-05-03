package com.petshop.mapper.orderhub;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.orderhub.EscrowTransaction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface EscrowTransactionMapper extends BaseMapper<EscrowTransaction> {

    /**
     * 根据交易流水号查询交易
     *
     * @param transactionNo 交易流水号
     * @return 交易信息
     */
    EscrowTransaction selectByTransactionNo(@Param("transactionNo") String transactionNo);

    /**
     * 查询账户的交易记录列表
     *
     * @param accountId 账户 ID
     * @param transactionType 交易类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易记录列表
     */
    List<EscrowTransaction> selectAccountTransactions(
            @Param("accountId") Integer accountId,
            @Param("transactionType") String transactionType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询用户的交易记录列表
     *
     * @param userId 用户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易记录列表
     */
    List<EscrowTransaction> selectUserTransactions(
            @Param("userId") Integer userId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计交易总金额
     *
     * @param accountId 账户 ID
     * @param transactionType 交易类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易总金额
     */
    Map<String, Object> statisticsTransactionAmount(
            @Param("accountId") Integer accountId,
            @Param("transactionType") String transactionType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计交易次数
     *
     * @param accountId 账户 ID
     * @param transactionType 交易类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易次数
     */
    Long countTransactions(
            @Param("accountId") Integer accountId,
            @Param("transactionType") String transactionType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按交易类型统计
     *
     * @param accountId 账户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易类型统计列表
     */
    List<Map<String, Object>> statisticsByTransactionType(
            @Param("accountId") Integer accountId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按日期分组统计交易金额
     *
     * @param accountId 账户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 日期分组统计列表
     */
    List<Map<String, Object>> groupTransactionsByDate(
            @Param("accountId") Integer accountId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待处理交易
     *
     * @param accountId 账户 ID
     * @return 待处理交易列表
     */
    List<EscrowTransaction> selectPendingTransactions(@Param("accountId") Integer accountId);

    /**
     * 更新交易状态
     *
     * @param id 交易 ID
     * @param status 新状态
     * @return 影响行数
     */
    int updateTransactionStatus(@Param("id") Integer id, @Param("status") String status);

    /**
     * 批量插入交易记录
     *
     * @param transactions 交易记录列表
     * @return 影响行数
     */
    int batchInsert(@Param("transactions") List<EscrowTransaction> transactions);

    /**
     * 查询交易明细，包含账户信息
     *
     * @param id 交易 ID
     * @return 交易明细
     */
    EscrowTransaction selectTransactionWithAccount(@Param("id") Integer id);

    /**
     * 查询收入交易列表
     *
     * @param accountId 账户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 收入交易列表
     */
    List<EscrowTransaction> selectIncomeTransactions(
            @Param("accountId") Integer accountId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询支出交易列表
     *
     * @param accountId 账户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 支出交易列表
     */
    List<EscrowTransaction> selectOutcomeTransactions(
            @Param("accountId") Integer accountId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询最大交易金额
     *
     * @param accountId 账户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 最大交易金额
     */
    BigDecimal maxTransactionAmount(
            @Param("accountId") Integer accountId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询最小交易金额
     *
     * @param accountId 账户 ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 最小交易金额
     */
    BigDecimal minTransactionAmount(
            @Param("accountId") Integer accountId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
