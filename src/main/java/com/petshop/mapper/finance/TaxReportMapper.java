package com.petshop.mapper.finance;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.finance.TaxReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 税务报表 Mapper 接口
 */
@Mapper
public interface TaxReportMapper extends BaseMapper<TaxReport> {

    /**
     * 根据报表编号查询
     *
     * @param reportNo 报表编号
     * @return 税务报表
     */
    TaxReport selectByReportNo(@Param("reportNo") String reportNo);

    /**
     * 按税务期间查询报表
     *
     * @param taxPeriod 税务期间
     * @return 税务报表
     */
    TaxReport selectByTaxPeriod(@Param("taxPeriod") String taxPeriod);

    /**
     * 按报表类型查询报表列表
     *
     * @param reportType 报表类型
     * @param declarationStatus 申报状态
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 税务报表列表
     */
    List<TaxReport> selectByReportType(
            @Param("reportType") String reportType,
            @Param("declarationStatus") String declarationStatus,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 查询待申报的报表
     *
     * @param declarationDeadline 申报截止日期
     * @return 税务报表列表
     */
    List<TaxReport> selectPendingDeclaration(@Param("declarationDeadline") LocalDateTime declarationDeadline);

    /**
     * 统计应纳税额
     *
     * @param reportType 报表类型
     * @param taxPeriod 税务期间
     * @return 应纳税额
     */
    BigDecimal sumTaxPayable(
            @Param("reportType") String reportType,
            @Param("taxPeriod") String taxPeriod);

    /**
     * 统计已缴税额
     *
     * @param reportType 报表类型
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 已缴税额
     */
    BigDecimal sumTaxPaid(
            @Param("reportType") String reportType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
