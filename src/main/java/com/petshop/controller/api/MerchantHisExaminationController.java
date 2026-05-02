package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.HisExaminationApplicationDTO;
import com.petshop.dto.HisExaminationReportGenerateDTO;
import com.petshop.dto.HisExaminationResultDTO;
import com.petshop.entity.his.HisExaminationApplication;
import com.petshop.entity.HisExaminationApplicationItem;
import com.petshop.entity.HisExaminationItem;
import com.petshop.entity.HisExaminationReport;
import com.petshop.entity.his.HisExaminationResult;
import com.petshop.exception.BusinessException;
import com.petshop.service.his.HisExaminationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 商家端 HIS 检查检验管理 API 控制器
 * 提供检查项目、检查申请、检查结果、检查报告的管理接口
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Slf4j
@RestController
@RequestMapping("/api/merchant/his")
@RequiredArgsConstructor
@Tag(name = "商家端 HIS 检查检验管理", description = "商家端检查检验相关接口")
public class MerchantHisExaminationController {

    private final HisExaminationService examinationService;

    // ==================== 检查项目管理 ====================

    /**
     * 获取检查项目列表
     *
     * @param itemType   项目类型（BLOOD_TEST, URINE_TEST, X_RAY, ULTRASOUND 等）
     * @param category   项目分类
     * @param keyword    搜索关键字
     * @param pageNum    页码，默认 1
     * @param pageSize   每页大小，默认 10
     * @return 检查项目分页列表
     */
    @GetMapping("/examination-items")
    @Operation(summary = "获取检查项目列表", description = "支持按类型、分类、关键字搜索检查项目")
    public ResponseEntity<Map<String, Object>> getExaminationItems(
            @Parameter(description = "项目类型") @RequestParam(required = false) String itemType,
            @Parameter(description = "项目分类") @RequestParam(required = false) String category,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") Integer pageSize) {
        
        Page<HisExaminationItem> page = examinationService.getExaminationItems(
                itemType, category, keyword, pageNum, pageSize);
        
        Map<String, Object> result = new HashMap<>();
        result.put("items", page.getRecords());
        result.put("total", page.getTotal());
        result.put("pageNum", page.getCurrent());
        result.put("pageSize", page.getSize());
        result.put("pages", page.getPages());
        
        return ResponseEntity.ok(result);
    }

    /**
     * 根据类型获取检查项目列表
     *
     * @param itemType 项目类型
     * @return 检查项目列表
     */
    @GetMapping("/examination-items/by-type")
    @Operation(summary = "根据类型获取检查项目", description = "获取指定类型的所有启用检查项目")
    public ResponseEntity<List<HisExaminationItem>> getItemsByType(
            @Parameter(description = "项目类型", required = true) @RequestParam String itemType) {
        List<HisExaminationItem> items = examinationService.getItemsByType(itemType);
        return ResponseEntity.ok(items);
    }

    /**
     * 获取检查项目详情
     *
     * @param itemId 项目 ID
     * @return 检查项目详情
     */
    @GetMapping("/examination-items/{id}")
    @Operation(summary = "获取检查项目详情", description = "获取指定检查项目的详细信息")
    public ResponseEntity<HisExaminationItem> getItemDetail(
            @Parameter(description = "项目 ID", required = true) @PathVariable Long id) {
        HisExaminationItem item = examinationService.getItemDetail(id);
        return ResponseEntity.ok(item);
    }

    // ==================== 检查申请管理 ====================

    /**
     * 创建检查申请
     *
     * @param applicationDTO 检查申请 DTO
     * @param userDetails    当前登录用户
     * @return 检查申请详情
     */
    @PostMapping("/examination-applications")
    @Operation(summary = "创建检查申请", description = "为患者创建检查检验申请单")
    public ResponseEntity<HisExaminationApplication> createApplication(
            @RequestBody HisExaminationApplicationDTO applicationDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        // TODO: 从用户详情中获取医生 ID、医生名称、科室 ID、科室名称
        // 这里暂时使用默认值
        Long merchantId = 1L; // TODO: 从登录信息中获取
        Long doctorId = 1L;
        String doctorName = "测试医生";
        Long departmentId = 1L;
        String departmentName = "检验科";
        
        HisExaminationApplication application = examinationService.createApplication(
                applicationDTO, merchantId, doctorId, doctorName, departmentId, departmentName);
        
        return ResponseEntity.ok(application);
    }

    /**
     * 获取检查申请详情
     *
     * @param applicationId 申请 ID
     * @return 检查申请详情
     */
    @GetMapping("/examination-applications/{id}")
    @Operation(summary = "获取检查申请详情", description = "获取指定检查申请的详细信息")
    public ResponseEntity<HisExaminationApplication> getApplicationDetail(
            @Parameter(description = "申请 ID", required = true) @PathVariable Long id) {
        HisExaminationApplication application = examinationService.getApplicationDetail(id);
        return ResponseEntity.ok(application);
    }

    /**
     * 根据申请单号获取申请详情
     *
     * @param applicationNo 申请单号
     * @return 检查申请详情
     */
    @GetMapping("/examination-applications/by-no/{applicationNo}")
    @Operation(summary = "根据单号获取申请", description = "根据申请单号获取检查申请详情")
    public ResponseEntity<HisExaminationApplication> getApplicationByNo(
            @Parameter(description = "申请单号", required = true) @PathVariable String applicationNo) {
        HisExaminationApplication application = examinationService.getApplicationByNo(applicationNo);
        if (application == null) {
            throw new BusinessException("申请单不存在");
        }
        return ResponseEntity.ok(application);
    }

    /**
     * 获取申请项目列表
     *
     * @param applicationId 申请 ID
     * @return 申请项目列表
     */
    @GetMapping("/examination-applications/{id}/items")
    @Operation(summary = "获取申请项目列表", description = "获取检查申请的所有项目明细")
    public ResponseEntity<List<HisExaminationApplicationItem>> getApplicationItems(
            @Parameter(description = "申请 ID", required = true) @PathVariable Long id) {
        List<HisExaminationApplicationItem> items = examinationService.getApplicationItems(id);
        return ResponseEntity.ok(items);
    }

    /**
     * 取消检查申请
     *
     * @param applicationId 申请 ID
     * @param reason        取消原因
     * @return 操作结果
     */
    @PostMapping("/examination-applications/{id}/cancel")
    @Operation(summary = "取消检查申请", description = "取消未完成的检查申请")
    public ResponseEntity<Map<String, Object>> cancelApplication(
            @Parameter(description = "申请 ID", required = true) @PathVariable Long id,
            @Parameter(description = "取消原因") @RequestParam String reason) {
        boolean success = examinationService.cancelApplication(id, reason);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "取消成功" : "取消失败");
        
        return ResponseEntity.ok(result);
    }

    /**
     * 获取待检查申请列表
     *
     * @param merchantId 商家 ID
     * @return 待检查申请列表
     */
    @GetMapping("/examination-applications/pending")
    @Operation(summary = "获取待检查申请", description = "获取所有待处理的检查申请，按优先级排序")
    public ResponseEntity<List<HisExaminationApplication>> getPendingApplications(
            @Parameter(description = "商家 ID") @RequestParam Long merchantId) {
        List<HisExaminationApplication> applications = examinationService.getPendingApplications(merchantId);
        return ResponseEntity.ok(applications);
    }

    // ==================== 检查结果管理 ====================

    /**
     * 录入检查结果
     *
     * @param applicationId 申请 ID
     * @param resultDTO     检查结果 DTO
     * @param userDetails   当前登录用户
     * @return 检查结果 ID
     */
    @PutMapping("/examination-results/{applicationId}")
    @Operation(summary = "录入检查结果", description = "为检查申请录入检查结果")
    public ResponseEntity<Map<String, Object>> submitResult(
            @Parameter(description = "申请 ID", required = true) @PathVariable Long applicationId,
            @RequestBody HisExaminationResultDTO resultDTO,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        // TODO: 从用户详情中获取检查医生信息
        Long examinerId = 1L; // TODO: 从登录信息中获取
        String examinerName = "检查医生";
        
        Long resultId = examinationService.submitResult(applicationId, resultDTO, examinerId, examinerName);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("resultId", resultId);
        result.put("message", "结果录入成功");
        
        return ResponseEntity.ok(result);
    }

    /**
     * 获取检查结果
     *
     * @param applicationId 申请 ID
     * @return 检查结果列表
     */
    @GetMapping("/examination-results/{applicationId}")
    @Operation(summary = "获取检查结果", description = "获取检查申请的所有结果")
    public ResponseEntity<List<HisExaminationResult>> getResults(
            @Parameter(description = "申请 ID", required = true) @PathVariable Long applicationId) {
        List<HisExaminationResult> results = examinationService.getResults(applicationId);
        return ResponseEntity.ok(results);
    }

    /**
     * 审核检查结果
     *
     * @param resultId 结果 ID
     * @param approved 是否通过
     * @param opinion  审核意见
     * @return 操作结果
     */
    @PostMapping("/examination-results/{id}/review")
    @Operation(summary = "审核检查结果", description = "审核医生审核检查结果")
    public ResponseEntity<Map<String, Object>> reviewResult(
            @Parameter(description = "结果 ID", required = true) @PathVariable Long id,
            @Parameter(description = "是否通过", required = true) @RequestParam Boolean approved,
            @Parameter(description = "审核意见") @RequestParam(required = false) String opinion,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        // TODO: 从用户详情中获取审核医生信息
        Long reviewerId = 1L; // TODO: 从登录信息中获取
        String reviewerName = "审核医生";
        
        boolean success = examinationService.reviewResult(id, reviewerId, reviewerName, approved, opinion);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "审核成功" : "审核失败");
        
        return ResponseEntity.ok(result);
    }

    /**
     * 获取待审核结果列表
     *
     * @param merchantId 商家 ID
     * @return 待审核结果列表
     */
    @GetMapping("/examination-results/pending-review")
    @Operation(summary = "获取待审核结果", description = "获取所有待审核的检查结果")
    public ResponseEntity<List<HisExaminationResult>> getPendingReviewResults(
            @Parameter(description = "商家 ID") @RequestParam Long merchantId) {
        List<HisExaminationResult> results = examinationService.getPendingReviewResults(merchantId);
        return ResponseEntity.ok(results);
    }

    // ==================== 检查报告管理 ====================

    /**
     * 生成检查报告
     *
     * @param applicationId 申请 ID
     * @param generateDTO   报告生成 DTO
     * @return 报告 ID
     */
    @PostMapping("/examination-reports/{applicationId}/generate")
    @Operation(summary = "生成检查报告", description = "根据检查结果生成标准化报告")
    public ResponseEntity<Map<String, Object>> generateReport(
            @Parameter(description = "申请 ID", required = true) @PathVariable Long applicationId,
            @RequestBody HisExaminationReportGenerateDTO generateDTO) {
        
        Long reportId = examinationService.generateReport(applicationId, generateDTO);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("reportId", reportId);
        result.put("message", "报告生成成功");
        
        return ResponseEntity.ok(result);
    }

    /**
     * 获取检查报告
     *
     * @param reportId 报告 ID
     * @return 检查报告详情
     */
    @GetMapping("/examination-reports/{id}")
    @Operation(summary = "获取检查报告", description = "获取指定检查报告的详细信息")
    public ResponseEntity<HisExaminationReport> getReport(
            @Parameter(description = "报告 ID", required = true) @PathVariable Long id) {
        HisExaminationReport report = examinationService.getReport(id);
        return ResponseEntity.ok(report);
    }

    /**
     * 根据报告编号获取报告
     *
     * @param reportNo 报告编号
     * @return 检查报告详情
     */
    @GetMapping("/examination-reports/by-no/{reportNo}")
    @Operation(summary = "根据编号获取报告", description = "根据报告编号获取检查报告详情")
    public ResponseEntity<HisExaminationReport> getReportByNo(
            @Parameter(description = "报告编号", required = true) @PathVariable String reportNo) {
        HisExaminationReport report = examinationService.getReportByNo(reportNo);
        if (report == null) {
            throw new BusinessException("报告不存在");
        }
        return ResponseEntity.ok(report);
    }

    /**
     * 根据申请 ID 获取报告
     *
     * @param applicationId 申请 ID
     * @return 检查报告
     */
    @GetMapping("/examination-applications/{id}/report")
    @Operation(summary = "获取申请对应的报告", description = "获取检查申请生成的报告")
    public ResponseEntity<HisExaminationReport> getReportByApplicationId(
            @Parameter(description = "申请 ID", required = true) @PathVariable Long id) {
        HisExaminationReport report = examinationService.getReportByApplicationId(id);
        if (report == null) {
            throw new BusinessException("报告未生成");
        }
        return ResponseEntity.ok(report);
    }

    /**
     * 获取患者的报告列表
     *
     * @param petId      宠物 ID
     * @param merchantId 商家 ID
     * @return 报告列表
     */
    @GetMapping("/examination-reports/by-pet")
    @Operation(summary = "获取患者报告列表", description = "获取指定宠物的所有检查报告")
    public ResponseEntity<List<HisExaminationReport>> getReportsByPetId(
            @Parameter(description = "宠物 ID", required = true) @RequestParam Long petId,
            @Parameter(description = "商家 ID") @RequestParam Long merchantId) {
        List<HisExaminationReport> reports = examinationService.getReportsByPetId(petId, merchantId);
        return ResponseEntity.ok(reports);
    }

    /**
     * 标记报告已打印
     *
     * @param reportId 报告 ID
     * @return 操作结果
     */
    @PostMapping("/examination-reports/{id}/print")
    @Operation(summary = "标记报告已打印", description = "标记检查报告已打印")
    public ResponseEntity<Map<String, Object>> markReportAsPrinted(
            @Parameter(description = "报告 ID", required = true) @PathVariable Long id) {
        boolean success = examinationService.markReportAsPrinted(id);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "标记成功" : "标记失败");
        
        return ResponseEntity.ok(result);
    }

    /**
     * 标记报告已发送
     *
     * @param reportId 报告 ID
     * @return 操作结果
     */
    @PostMapping("/examination-reports/{id}/send")
    @Operation(summary = "标记报告已发送", description = "标记检查报告已发送给客户")
    public ResponseEntity<Map<String, Object>> markReportAsSent(
            @Parameter(description = "报告 ID", required = true) @PathVariable Long id) {
        boolean success = examinationService.markReportAsSent(id);
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        result.put("message", success ? "标记成功" : "标记失败");
        
        return ResponseEntity.ok(result);
    }

    // ==================== 统计查询 ====================

    /**
     * 统计申请数量
     *
     * @param merchantId 商家 ID
     * @param status     申请状态
     * @param startDate  开始日期
     * @param endDate    结束日期
     * @return 申请数量
     */
    @GetMapping("/statistics/applications")
    @Operation(summary = "统计申请数量", description = "按条件统计检查申请数量")
    public ResponseEntity<Integer> countApplications(
            @Parameter(description = "商家 ID", required = true) @RequestParam Long merchantId,
            @Parameter(description = "申请状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate) {
        Integer count = examinationService.countApplications(merchantId, status, startDate, endDate);
        return ResponseEntity.ok(count);
    }

    /**
     * 统计危急值数量
     *
     * @param startDate 开始日期
     * @param endDate   结束日期
     * @return 危急值数量
     */
    @GetMapping("/statistics/critical-values")
    @Operation(summary = "统计危急值数量", description = "统计指定日期范围内的危急值数量")
    public ResponseEntity<Integer> countCriticalValues(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate) {
        Integer count = examinationService.countCriticalValues(startDate, endDate);
        return ResponseEntity.ok(count);
    }
}
