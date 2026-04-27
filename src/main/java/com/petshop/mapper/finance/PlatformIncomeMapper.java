package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.PlatformIncome;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 平台收入 Mapper 接口
 */
@Mapper
public interface PlatformIncomeMapper extends BaseMapper<PlatformIncome> {

    /**
     * 根据收入流水号查询
     *
     * @param incomeNo 收入流水号
     * @return 平台收入
     */
    PlatformIncome selectByIncomeNo(@Param("incomeNo") String incomeNo);

    /**
     * 根据订单 ID 查询收入记录
     *
     * @param orderId 订单 ID
     * @return 平台收入
     */
    PlatformIncome selectByOrderId(@Param("orderId") Integer orderId);

    /**
     * 按收入类型查询收入列表
     *
     * @param incomeType 收入类型
     * @param incomeStatus 收入状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 收入列表
     */
    List<PlatformIncome> selectByIncomeType(
            @Param("incomeType") String incomeType,
            @Param("incomeStatus") String incomeStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询商家的收入记录
     *
     * @param merchantId 商家 ID
     * @param incomeType 收入类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 收入列表
     */
    List<PlatformIncome> selectByMerchantId(
            @Param("merchantId") Integer merchantId,
            @Param("incomeType") String incomeType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计收入总金额
     *
     * @param incomeType 收入类型
     * @param incomeStatus 收入状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 收入总金额
     */
    BigDecimal sumIncomeAmount(
            @Param("incomeType") String incomeType,
            @Param("incomeStatus") String incomeStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计财务期间收入
     *
     * @param financePeriod 财务期间
     * @return 收入总金额
     */
    BigDecimal sumByFinancePeriod(@Param("financePeriod") String financePeriod);
}
