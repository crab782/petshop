package com.petshop.controller.erp;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.FinancialStatement;
import com.petshop.service.erp.finance.FinancialStatementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * 财务报表管理 Controller
 */
@RestController
@RequestMapping("/api/admin/erp/financial-statement")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "财务报表管理", description = "平台财务报表生成、审核、发布管理")
public class FinancialStatementController {

    @Autowired
    private FinancialStatementService financialStatementService;

    /**
     * 分页查询财务报表列表
     */
    @GetMapping("/list")
    @Operation(summary = "分页查询财务报表列表", description = "支持按报表类型、报表状态、日期范围筛选")
    public ApiResponse<Map<String, Object>> getList(
            @Parameter(description = "报表类型：1-日报，2-周报，3-月报，4-季报，5-年报") @RequestParam(required = false) Integer statementType,
            @Parameter(description = "报表状态：0-草稿，1-已生成，2-已审核，3-已发布") @RequestParam(required = false) Integer statementStatus,
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        return financialStatementService.getFinancialStatementPage(statementType, statementStatus, startDate, endDate, pageNum, pageSize);
    }

    /**
     * 查询财务报表详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询财务报表详情", description = "根据报表 ID 查询详细信息")
    public ApiResponse<FinancialStatement> getDetail(
            @Parameter(description = "报表 ID") @PathVariable Long id) {
        return financialStatementService.getFinancialStatementDetail(id);
    }

    /**
     * 创建财务报表
     */
    @PostMapping("/create")
    @Operation(summary = "创建财务报表", description = "手动创建财务报表")
    public ApiResponse<FinancialStatement> create(
            @Parameter(description = "财务报表信息") @RequestBody FinancialStatement financialStatement) {
        return financialStatementService.createFinancialStatement(financialStatement);
    }

    /**
     * 更新财务报表
     */
    @PutMapping("/update")
    @Operation(summary = "更新财务报表", description = "修改财务报表信息")
    public ApiResponse<FinancialStatement> update(
            @Parameter(description = "财务报表信息") @RequestBody FinancialStatement financialStatement) {
        return financialStatementService.updateFinancialStatement(financialStatement);
    }

    /**
     * 删除财务报表
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除财务报表", description = "删除指定的财务报表")
    public ApiResponse<String> delete(
            @Parameter(description = "报表 ID") @PathVariable Long id) {
        return financialStatementService.deleteFinancialStatement(id);
    }

    /**
     * 生成财务报表
     */
    @PostMapping("/{type}/generate")
    @Operation(summary = "生成财务报表", description = "根据报表类型自动生成财务报表")
    public ApiResponse<FinancialStatement> generate(
            @Parameter(description = "报表类型：1-日报，2-周报，3-月报，4-季报，5-年报") @PathVariable Integer type,
            @Parameter(description = "开始日期") @RequestParam LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam LocalDate endDate) {
        return financialStatementService.generateFinancialStatement(type, startDate, endDate);
    }

    /**
     * 审核通过
     */
    @PutMapping("/{id}/approve")
    @Operation(summary = "审核通过", description = "审核通过财务报表")
    public ApiResponse<String> approve(
            @Parameter(description = "报表 ID") @PathVariable Long id,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion) {
        return financialStatementService.auditStatement(id, true, opinion);
    }

    /**
     * 审核拒绝
     */
    @PutMapping("/{id}/reject")
    @Operation(summary = "审核拒绝", description = "审核驳回财务报表")
    public ApiResponse<String> reject(
            @Parameter(description = "报表 ID") @PathVariable Long id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        return financialStatementService.auditStatement(id, false, reason);
    }

    /**
     * 发布报表
     */
    @PutMapping("/{id}/publish")
    @Operation(summary = "发布报表", description = "发布已审核的财务报表")
    public ApiResponse<String> publish(
            @Parameter(description = "报表 ID") @PathVariable Long id) {
        return financialStatementService.publishStatement(id);
    }

    /**
     * 下载报表文件
     */
    @GetMapping("/{id}/download")
    @Operation(summary = "下载报表文件", description = "下载财务报表文件")
    public ApiResponse<String> download(
            @Parameter(description = "报表 ID") @PathVariable Long id) {
        return financialStatementService.downloadStatement(id);
    }

    /**
     * 统计财务数据概览
     */
    @GetMapping("/overview")
    @Operation(summary = "统计财务数据概览", description = "获取财务数据概览统计")
    public ApiResponse<Map<String, Object>> getOverview(
            @Parameter(description = "开始日期") @RequestParam(required = false) LocalDate startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) LocalDate endDate) {
        return financialStatementService.getFinancialOverview(startDate, endDate);
    }
}
