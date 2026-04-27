package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.FinanceTransaction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 财务流水 Mapper 接口
 */
@Mapper
public interface FinanceTransactionMapper extends BaseMapper<FinanceTransaction> {

    /**
     * 根据流水号查询
     *
     * @param transactionNo 流水号
     * @return 财务流水
     */
    FinanceTransaction selectByTransactionNo(@Param("transactionNo") String transactionNo);

    /**
     * 根据业务流水号查询
     *
     * @param businessNo 业务流水号
     * @return 财务流水
     */
    FinanceTransaction selectByBusinessNo(@Param("businessNo") String businessNo);

    /**
     * 按账户查询流水列表
     *
     * @param accountType 账户类型
     * @param accountId 账户 ID
     * @param transactionType 交易类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 流水列表
     */
    List<FinanceTransaction> selectByAccount(
            @Param("accountType") String accountType,
            @Param("accountId") Integer accountId,
            @Param("transactionType") String transactionType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 按业务类型查询流水
     *
     * @param businessType 业务类型
     * @param transactionStatus 交易状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 流水列表
     */
    List<FinanceTransaction> selectByBusinessType(
            @Param("businessType") String businessType,
            @Param("transactionStatus") String transactionStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询未对账的流水
     *
     * @param financePeriod 财务期间
     * @return 流水列表
     */
    List<FinanceTransaction> selectUnreconciled(@Param("financePeriod") String financePeriod);

    /**
     * 统计交易金额
     *
     * @param accountType 账户类型
     * @param accountId 账户 ID
     * @param transactionType 交易类型
     * @param transactionStatus 交易状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 交易金额
     */
    BigDecimal sumTransactionAmount(
            @Param("accountType") String accountType,
            @Param("accountId") Integer accountId,
            @Param("transactionType") String transactionType,
            @Param("transactionStatus") String transactionStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计财务期间交易金额
     *
     * @param financePeriod 财务期间
     * @param transactionType 交易类型
     * @return 交易金额
     */
    BigDecimal sumByFinancePeriod(
            @Param("financePeriod") String financePeriod,
            @Param("transactionType") String transactionType);

    /**
     * 批量更新对账状态
     *
     * @param ids 流水 ID 列表
     * @param reconcilerId 对账人 ID
     * @return 更新数量
     */
    Integer batchUpdateReconciled(
            @Param("ids") List<Long> ids,
            @Param("reconcilerId") Integer reconcilerId);
}
