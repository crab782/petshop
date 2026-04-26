package com.petshop.service.pms;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ProjectMetricsDTO;
import com.petshop.entity.pms.PmsProjectMetrics;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 项目指标服务接口
 * 用于统计和跟踪运营项目的各项指标数据
 */
public interface PmsProjectMetricsService extends IService<PmsProjectMetrics> {

    /**
     * 分页查询项目指标列表
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param pageable 分页参数
     * @return 指标列表分页数据
     */
    Page<PmsProjectMetrics> listMetrics(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate, Pageable pageable);

    /**
     * 根据 ID 查询指标详情
     *
     * @param id 指标 ID
     * @return 指标详情
     */
    PmsProjectMetrics getById(Integer id);

    /**
     * 创建项目指标
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @param metricValue 指标值
     * @param unit 单位
     * @return 创建的指标
     */
    PmsProjectMetrics create(Integer projectId, String metricName, BigDecimal metricValue, String unit);

    /**
     * 批量创建指标
     *
     * @param metrics 指标列表
     */
    void batchCreate(List<PmsProjectMetrics> metrics);

    /**
     * 更新指标值
     *
     * @param id 指标 ID
     * @param metricValue 指标值
     */
    void updateMetricValue(Integer id, BigDecimal metricValue);

    /**
     * 删除指标
     *
     * @param id 指标 ID
     */
    void delete(Integer id);

    /**
     * 批量删除指标
     *
     * @param ids 指标 ID 列表
     */
    void batchDelete(List<Integer> ids);

    /**
     * 统计项目指标概览
     *
     * @param projectId 项目 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 指标概览数据
     */
    ProjectMetricsDTO getMetricsOverview(Integer projectId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取指标趋势数据
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 趋势数据（日期 - 值映射）
     */
    Map<LocalDate, BigDecimal> getMetricTrend(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate);

    /**
     * 计算指标平均值
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 平均值
     */
    BigDecimal calculateAverage(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate);

    /**
     * 获取指标最大值
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 最大值
     */
    BigDecimal getMaxValue(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate);

    /**
     * 获取指标最小值
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 最小值
     */
    BigDecimal getMinValue(Integer projectId, String metricName, LocalDate startDate, LocalDate endDate);

    /**
     * 统计项目总指标数
     *
     * @param projectId 项目 ID
     * @return 指标数量
     */
    long countByProjectId(Integer projectId);

    /**
     * 统计各指标名称数量
     *
     * @param projectId 项目 ID
     * @return 指标名称 - 数量映射
     */
    Map<String, Long> countByMetricName(Integer projectId);

    /**
     * 查询最新指标数据
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @return 最新指标
     */
    PmsProjectMetrics getLatestMetric(Integer projectId, String metricName);

    /**
     * 对比两个时间段的指标
     *
     * @param projectId 项目 ID
     * @param metricName 指标名称
     * @param startDate1 第一段时间开始
     * @param endDate1 第一段时间结束
     * @param startDate2 第二段时间开始
     * @param endDate2 第二段时间结束
     * @return 对比结果 [第一段时间平均值，第二段时间平均值，增长率]
     */
    BigDecimal[] compareMetrics(Integer projectId, String metricName, LocalDate startDate1, LocalDate endDate1, LocalDate startDate2, LocalDate endDate2);
}
