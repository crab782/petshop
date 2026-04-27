package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.TaxReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * 税务报表 Mapper 接口
 */
@Mapper
public interface TaxReportMapper extends BaseMapper<TaxReport> {

    TaxReport selectByReportNo(@Param("reportNo") String reportNo);

    List<TaxReport> selectByMerchantId(
            @Param("merchantId") Long merchantId,
            @Param("reportType") String reportType,
            @Param("taxType") String taxType);

    List<TaxReport> selectByReportType(
            @Param("reportType") String reportType,
            @Param("taxType") String taxType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    List<TaxReport> selectByStatus(@Param("status") String status);

    List<TaxReport> selectPendingDeclaration(@Param("deadline") LocalDate deadline);

    BigDecimal sumTaxAmount(
            @Param("reportType") String reportType,
            @Param("taxType") String taxType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    BigDecimal sumPaidTaxAmount(
            @Param("reportType") String reportType,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    Integer countByStatus(@Param("status") String status);
}
