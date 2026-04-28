package com.petshop.service;

import com.petshop.dto.RevenueReportDTO;
import com.petshop.dto.RevenueSummaryRequest;
import com.petshop.entity.PlatformRevenue;
import com.petshop.entity.TaxFiling;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 平台营收服务接口
 */
public interface PlatformRevenueService {

    /**
     * 记录营收
     *
     * @param revenue 营收信息
     * @return 记录后的营收信息
     */
    PlatformRevenue recordRevenue(PlatformRevenue revenue);

    /**
     * 获取营收汇总
     *
     * @param request 汇总请求参数
     * @return 营收汇总数据
     */
    Map<String, Object> getRevenueSummary(RevenueSummaryRequest request);

    /**
     * 生成营收报表
     *
     * @param period 报表周期（格式：daily-2024-01-15, weekly-2024-W02, monthly-2024-01, yearly-2024）
     * @return 营收报表
     */
    RevenueReportDTO generateRevenueReport(String period);

    /**
     * 生成税务申报数据
     *
     * @param period 申报周期（格式：yyyy-MM）
     * @return 税务申报数据
     */
    TaxFiling generateTaxFilingData(String period);

    /**
     * 按类型查询营收
     *
     * @param revenueType 营收类型
     * @param startTime   开始时间
     * @param endTime     结束时间
     * @return 营收记录列表
     */
    List<PlatformRevenue> getRevenueByType(String revenueType, LocalDateTime startTime, LocalDateTime endTime);

    /**
     * 根据ID查询营收记录
     *
     * @param id 营收ID
     * @return 营收记录
     */
    PlatformRevenue getById(Long id);

    /**
     * 分页查询营收记录
     *
     * @param startTime 开始时间
     * @param endTime   结束时间
     * @param pageNum   页码
     * @param pageSize  每页大小
     * @return 分页数据
     */
    Map<String, Object> getRevenuePage(LocalDateTime startTime, LocalDateTime endTime,
                                        Integer revenueType, Integer pageNum, Integer pageSize);

    /**
     * 更新营收记录
     *
     * @param revenue 营收信息
     * @return 更新后的营收信息
     */
    PlatformRevenue updateRevenue(PlatformRevenue revenue);

    /**
     * 删除营收记录
     *
     * @param id 营收ID
     * @return 是否删除成功
     */
    boolean deleteRevenue(Long id);

    /**
     * 获取营收趋势
     *
     * @param days 天数
     * @return 营收趋势数据
     */
    List<Map<String, Object>> getRevenueTrend(Integer days);

    /**
     * 获取税务申报记录
     *
     * @param period 申报周期
     * @return 税务申报记录
     */
    TaxFiling getTaxFiling(String period);

    /**
     * 更新税务申报状态
     *
     * @param id     申报ID
     * @param status 状态
     * @param remark 备注
     * @return 更新后的申报记录
     */
    TaxFiling updateTaxFilingStatus(Long id, Integer status, String remark);
}
