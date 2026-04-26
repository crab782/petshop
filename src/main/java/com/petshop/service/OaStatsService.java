package com.petshop.service;

import java.time.LocalDate;
import java.util.Map;

/**
 * OA 统计服务接口
 */
public interface OaStatsService {

    /**
     * 获取仪表盘统计概览
     * @param merchantId 商家 ID
     * @param userId 用户 ID
     * @return 统计概览数据
     */
    Map<String, Object> getDashboardOverview(Integer merchantId, Integer userId);

    /**
     * 获取审批统计
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 审批统计数据
     */
    Map<String, Object> getApprovalStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取任务统计
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 任务统计数据
     */
    Map<String, Object> getTaskStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 获取会议统计
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 会议统计数据
     */
    Map<String, Object> getMeetingStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    /**
     * 导出审批报表
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param type 导出类型 (excel/csv)
     * @return 报表数据
     */
    byte[] exportApprovalReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type);

    /**
     * 导出任务报表
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param type 导出类型 (excel/csv)
     * @return 报表数据
     */
    byte[] exportTaskReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type);

    /**
     * 导出会议报表
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param type 导出类型 (excel/csv)
     * @return 报表数据
     */
    byte[] exportMeetingReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type);

    /**
     * 导出综合报表
     * @param merchantId 商家 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param type 导出类型 (excel/csv)
     * @return 报表数据
     */
    byte[] exportComprehensiveReport(Integer merchantId, LocalDate startDate, LocalDate endDate, String type);
}
