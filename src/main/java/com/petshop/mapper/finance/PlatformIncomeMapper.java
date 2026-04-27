package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.PlatformIncome;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * 平台收入 Mapper 接口
 */
@Mapper
public interface PlatformIncomeMapper extends BaseMapper<PlatformIncome> {

    PlatformIncome selectByIncomeNo(@Param("incomeNo") String incomeNo);

    List<PlatformIncome> selectByIncomeType(
            @Param("incomeType") String incomeType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    List<PlatformIncome> selectBySourceType(
            @Param("sourceType") String sourceType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    List<PlatformIncome> selectByMerchantId(
            @Param("merchantId") Long merchantId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    List<PlatformIncome> selectUnsettled(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    BigDecimal sumIncomeAmount(
            @Param("incomeType") String incomeType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    BigDecimal sumNetIncome(
            @Param("incomeType") String incomeType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    Integer countByIncomeType(
            @Param("incomeType") String incomeType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);
}
