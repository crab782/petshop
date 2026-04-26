package com.petshop.orderhub.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.orderhub.entity.EscrowTransaction;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface EscrowTransactionMapper extends BaseMapper<EscrowTransaction> {

    /**
     * 查询账户的交易历史
     *
     * @param accountId 账户 ID
     * @param startDate 开始时间
     * @param endDate 结束时间
     * @param transactionType 交易类型
     * @return 交易历史列表
     */
    List<EscrowTransaction> selectTransactionHistory(
            @Param("accountId") Integer accountId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("transactionType") String transactionType);

    /**
     * 查询账户的交易总金额
     *
     * @param accountId 账户 ID
     * @param startDate 开始时间
     * @param endDate 结束时间
     * @param transactionType 交易类型
     * @return 交易总金额
     */
    java.math.BigDecimal selectTotalAmount(
            @Param("accountId") Integer accountId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("transactionType") String transactionType);
}
