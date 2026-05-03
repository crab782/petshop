package com.petshop.service.erp.finance;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.FinancialStatement;
import com.baomidou.mybatisplus.extension.service.IService;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 财务报表管理 Service 接口
 */
public interface FinancialStatementService extends IService<FinancialStatement> {

    /**
     * 分页查询财务报表
     *
     * @param statementType 报表类型
     * @param statementStatus 报表状态
     * @param startDate     开始日期
     * @param endDate       结束日期
     * @param pageNum       页码
     * @param pageSize      每页大小
     * @return 财务报表分页数据
     */
    ApiResponse<Map<String, Object>> getFinancialStatementPage(Integer statementType, Integer statementStatus, LocalDate startDate, LocalDate endDate, Integer pageNum, Integer pageSize);

    /**
     * 查询财务报表详情
     *
     * @param id 报表 ID
     * @return 财务报表详情
     */
    ApiResponse<FinancialStatement> getFinancialStatementDetail(Long id);

    /**
     * 创建财务报表
     *
     * @param financialStatement 财务报表信息
     * @return 创建的财务报表
     */
    ApiResponse<FinancialStatement> createFinancialStatement(FinancialStatement financialStatement);

    /**
     * 更新财务报表
     *
     * @param financialStatement 财务报表信息
     * @return 更新后的财务报表
     */
    ApiResponse<FinancialStatement> updateFinancialStatement(FinancialStatement financialStatement);

    /**
     * 删除财务报表
     *
     * @param id 报表 ID
     * @return 删除结果
     */
    ApiResponse<String> deleteFinancialStatement(Long id);

    /**
     * 生成财务报表
     *
     * @param type 报表类型
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 生成的财务报表
     */
    ApiResponse<FinancialStatement> generateFinancialStatement(Integer type, LocalDate startDate, LocalDate endDate);

    /**
     * 审核财务报表
     *
     * @param id 报表 ID
     * @param approved 是否通过
     * @param opinion 审核意见
     * @return 审核结果
     */
    ApiResponse<String> auditStatement(Long id, boolean approved, String opinion);

    /**
     * 发布财务报表
     *
     * @param id 报表 ID
     * @return 发布结果
     */
    ApiResponse<String> publishStatement(Long id);

    /**
     * 下载财务报表文件
     *
     * @param id 报表 ID
     * @return 下载结果
     */
    ApiResponse<String> downloadStatement(Long id);

    /**
     * 获取财务数据概览
     *
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 概览统计数据
     */
    ApiResponse<Map<String, Object>> getFinancialOverview(LocalDate startDate, LocalDate endDate);

    /**
     * 生成日报表
     *
     * @param date  日期
     * @return 生成结果
     */
    ApiResponse<String> generateDailyReport(LocalDate date);

    /**
     * 生成月报表
     *
     * @param year  年份
     * @param month 月份
     * @return 生成结果
     */
    ApiResponse<String> generateMonthlyReport(Integer year, Integer month);

    /**
     * 生成年度报表
     *
     * @param year  年份
     * @return 生成结果
     */
    ApiResponse<String> generateYearlyReport(Integer year);

    /**
     * 查询财务报表统计数据
     *
     * @param statementType 报表类型
     * @param startDate     开始日期
     * @param endDate       结束日期
     * @return 统计数据
     */
    ApiResponse<Map<String, Object>> getStatementStatistics(Integer statementType, LocalDate startDate, LocalDate endDate);

    /**
     * 导出财务报表
     *
     * @param id 报表 ID
     * @return 导出文件路径
     */
    ApiResponse<String> exportFinancialStatement(Long id);

    /**
     * 查询最新报表
     *
     * @param statementType 报表类型
     * @return 最新报表
     */
    ApiResponse<FinancialStatement> getLatestStatement(Integer statementType);

    /**
     * 批量生成报表
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @param type      报表类型
     * @return 生成结果
     */
    ApiResponse<String> batchGenerateStatements(LocalDate startDate, LocalDate endDate, Integer type);
}
