package com.petshop.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.CrmSatisfactionSurvey;
import com.petshop.entity.CrmSurveyResponse;
import com.petshop.entity.PlatformSatisfactionSurvey;
import com.petshop.entity.PlatformSurveyResponse;
import com.petshop.service.CrmSatisfactionSurveyService;
import com.petshop.service.PlatformSatisfactionSurveyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Tag(name = "满意度调查管理", description = "满意度调查创建、发布、回复、统计等接口")
@RestController
@RequestMapping("/api/admin/satisfaction-survey")
@Validated
public class SatisfactionSurveyController {

    @Autowired
    private PlatformSatisfactionSurveyService platformSurveyService;

    @Autowired
    private CrmSatisfactionSurveyService crmSurveyService;

    @Operation(summary = "获取平台满意度调查列表", description = "获取所有平台满意度调查，支持分页")
    @GetMapping("/platform")
    public ResponseEntity<ApiResponse<Page<PlatformSatisfactionSurvey>>> getPlatformSurveys(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "调查类型") @RequestParam(required = false) String surveyType) {
        
        if (status != null || surveyType != null) {
            Page<PlatformSatisfactionSurvey> page = platformSurveyService.page(current, size);
            return ResponseEntity.ok(ApiResponse.success(page));
        }
        
        Page<PlatformSatisfactionSurvey> page = platformSurveyService.page(current, size);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @Operation(summary = "获取平台满意度调查详情", description = "根据 ID 获取平台满意度调查详细信息")
    @GetMapping("/platform/{id}")
    public ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> getPlatformSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        PlatformSatisfactionSurvey survey = platformSurveyService.getById(id);
        if (survey == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(404, "调查不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(survey));
    }

    @Operation(summary = "创建平台满意度调查", description = "添加新的平台满意度调查")
    @PostMapping("/platform")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> createPlatformSurvey(
            @Parameter(description = "调查信息") @Valid @RequestBody PlatformSatisfactionSurvey survey) {
        try {
            PlatformSatisfactionSurvey created = platformSurveyService.create(survey);
            return ResponseEntity.ok(ApiResponse.success("调查创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新平台满意度调查", description = "更新平台满意度调查信息")
    @PutMapping("/platform/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> updatePlatformSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "调查信息") @Valid @RequestBody PlatformSatisfactionSurvey survey) {
        survey.setId(id);
        try {
            PlatformSatisfactionSurvey updated = platformSurveyService.update(survey);
            return ResponseEntity.ok(ApiResponse.success("调查更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除平台满意度调查", description = "删除指定的平台满意度调查")
    @DeleteMapping("/platform/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePlatformSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            boolean deleted = platformSurveyService.deleteById(id);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("调查删除成功", null));
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "调查不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除平台满意度调查", description = "批量删除平台满意度调查")
    @DeleteMapping("/platform/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> batchDeletePlatformSurveys(
            @Parameter(description = "调查 ID 列表") @RequestBody List<Integer> ids) {
        try {
            boolean deleted = platformSurveyService.deleteBatch(ids);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "批量删除失败"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发布平台满意度调查", description = "发布指定的平台满意度调查")
    @PutMapping("/platform/{id}/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> publishPlatformSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            PlatformSatisfactionSurvey survey = platformSurveyService.publishSurvey(id);
            return ResponseEntity.ok(ApiResponse.success("调查已发布", survey));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "暂停平台满意度调查", description = "暂停指定的平台满意度调查")
    @PutMapping("/platform/{id}/pause")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> pausePlatformSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            PlatformSatisfactionSurvey survey = platformSurveyService.pauseSurvey(id);
            return ResponseEntity.ok(ApiResponse.success("调查已暂停", survey));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "暂停调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "关闭平台满意度调查", description = "关闭指定的平台满意度调查")
    @PutMapping("/platform/{id}/close")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PlatformSatisfactionSurvey>> closePlatformSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            PlatformSatisfactionSurvey survey = platformSurveyService.closeSurvey(id);
            return ResponseEntity.ok(ApiResponse.success("调查已关闭", survey));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "关闭调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取按状态筛选的调查列表", description = "根据状态获取平台满意度调查列表")
    @GetMapping("/platform/status/{status}")
    public ResponseEntity<ApiResponse<List<PlatformSatisfactionSurvey>>> getSurveysByStatus(
            @Parameter(description = "状态", example = "active") @PathVariable String status) {
        List<PlatformSatisfactionSurvey> surveys = platformSurveyService.listByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(surveys));
    }

    @Operation(summary = "获取按类型筛选的调查列表", description = "根据类型获取平台满意度调查列表")
    @GetMapping("/platform/type/{surveyType}")
    public ResponseEntity<ApiResponse<List<PlatformSatisfactionSurvey>>> getSurveysByType(
            @Parameter(description = "调查类型", example = "service") @PathVariable String surveyType) {
        List<PlatformSatisfactionSurvey> surveys = platformSurveyService.listByType(surveyType);
        return ResponseEntity.ok(ApiResponse.success(surveys));
    }

    @Operation(summary = "获取按日期范围筛选的调查列表", description = "根据日期范围获取平台满意度调查列表")
    @GetMapping("/platform/date-range")
    public ResponseEntity<ApiResponse<List<PlatformSatisfactionSurvey>>> getSurveysByDateRange(
            @Parameter(description = "开始时间", example = "2024-01-01T00:00:00") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间", example = "2024-12-31T23:59:59") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        List<PlatformSatisfactionSurvey> surveys = platformSurveyService.listByDateRange(startTime, endTime);
        return ResponseEntity.ok(ApiResponse.success(surveys));
    }

    @Operation(summary = "提交调查回复", description = "用户提交平台满意度调查回复")
    @PostMapping("/platform/{surveyId}/response")
    public ResponseEntity<ApiResponse<PlatformSurveyResponse>> submitPlatformResponse(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer surveyId,
            @Parameter(description = "回复信息") @Valid @RequestBody PlatformSurveyResponse response) {
        try {
            response.setSurveyId(surveyId);
            PlatformSurveyResponse submitted = platformSurveyService.submitResponse(response);
            return ResponseEntity.ok(ApiResponse.success("回复提交成功", submitted));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "提交回复失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取调查回复详情", description = "根据 ID 获取调查回复详细信息")
    @GetMapping("/platform/response/{id}")
    public ResponseEntity<ApiResponse<PlatformSurveyResponse>> getPlatformResponse(
            @Parameter(description = "回复 ID", example = "1") @PathVariable Integer id) {
        PlatformSurveyResponse response = platformSurveyService.getResponseById(id);
        if (response == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(404, "回复不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "获取调查的所有回复", description = "获取指定调查的所有回复")
    @GetMapping("/platform/{surveyId}/responses")
    public ResponseEntity<ApiResponse<List<PlatformSurveyResponse>>> getPlatformResponsesBySurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer surveyId) {
        List<PlatformSurveyResponse> responses = platformSurveyService.listResponsesBySurveyId(surveyId);
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @Operation(summary = "获取用户的所有回复", description = "获取指定用户的所有调查回复")
    @GetMapping("/platform/user/{userId}/responses")
    public ResponseEntity<ApiResponse<List<PlatformSurveyResponse>>> getPlatformResponsesByUser(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        List<PlatformSurveyResponse> responses = platformSurveyService.listResponsesByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(responses));
    }

    @Operation(summary = "获取调查统计信息", description = "获取指定调查的统计数据")
    @GetMapping("/platform/{surveyId}/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getPlatformSurveyStatistics(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer surveyId) {
        Map<String, Object> statistics = platformSurveyService.getSurveyStatistics(surveyId);
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @Operation(summary = "检查用户是否已完成调查", description = "检查指定用户是否已完成指定调查")
    @GetMapping("/platform/{surveyId}/user/{userId}/completed")
    public ResponseEntity<ApiResponse<Boolean>> checkUserCompletedSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer surveyId,
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        boolean completed = platformSurveyService.isUserCompletedSurvey(surveyId, userId);
        return ResponseEntity.ok(ApiResponse.success(completed));
    }

    @Operation(summary = "检查用户是否可参与调查", description = "检查指定用户是否可参与指定调查")
    @GetMapping("/platform/{surveyId}/user/{userId}/can-participate")
    public ResponseEntity<ApiResponse<Boolean>> checkUserCanParticipate(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer surveyId,
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        boolean canParticipate = platformSurveyService.canUserParticipate(surveyId, userId);
        return ResponseEntity.ok(ApiResponse.success(canParticipate));
    }

    @Operation(summary = "发放奖励", description = "为调查回复发放奖励")
    @PostMapping("/platform/response/{responseId}/reward")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> awardResponseReward(
            @Parameter(description = "回复 ID", example = "1") @PathVariable Integer responseId) {
        try {
            platformSurveyService.awardReward(responseId);
            return ResponseEntity.ok(ApiResponse.success("奖励发放成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "奖励发放失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取活跃调查列表", description = "获取所有正在进行的活跃调查")
    @GetMapping("/platform/active")
    public ResponseEntity<ApiResponse<List<PlatformSatisfactionSurvey>>> getActivePlatformSurveys() {
        List<PlatformSatisfactionSurvey> surveys = platformSurveyService.listActiveSurveys();
        return ResponseEntity.ok(ApiResponse.success(surveys));
    }

    @Operation(summary = "获取 CRM 满意度调查列表", description = "获取所有 CRM 满意度调查，支持分页")
    @GetMapping("/crm")
    public ResponseEntity<ApiResponse<Page<CrmSatisfactionSurvey>>> getCrmSurveys(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") int current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size) {
        Page<CrmSatisfactionSurvey> page = crmSurveyService.page(current, size);
        return ResponseEntity.ok(ApiResponse.success(page));
    }

    @Operation(summary = "获取 CRM 满意度调查详情", description = "根据 ID 获取 CRM 满意度调查详细信息")
    @GetMapping("/crm/{id}")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> getCrmSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        CrmSatisfactionSurvey survey = crmSurveyService.getById(id);
        if (survey == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(404, "调查不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(survey));
    }

    @Operation(summary = "创建 CRM 满意度调查", description = "添加新的 CRM 满意度调查")
    @PostMapping("/crm")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> createCrmSurvey(
            @Parameter(description = "调查信息") @Valid @RequestBody CrmSatisfactionSurvey survey) {
        try {
            CrmSatisfactionSurvey created = crmSurveyService.create(survey);
            return ResponseEntity.ok(ApiResponse.success("调查创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新 CRM 满意度调查", description = "更新 CRM 满意度调查信息")
    @PutMapping("/crm/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> updateCrmSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "调查信息") @Valid @RequestBody CrmSatisfactionSurvey survey) {
        survey.setId(id);
        try {
            CrmSatisfactionSurvey updated = crmSurveyService.update(survey);
            return ResponseEntity.ok(ApiResponse.success("调查更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除 CRM 满意度调查", description = "删除指定的 CRM 满意度调查")
    @DeleteMapping("/crm/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteCrmSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            boolean deleted = crmSurveyService.deleteById(id);
            if (deleted) {
                return ResponseEntity.ok(ApiResponse.success("调查删除成功", null));
            } else {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "调查不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "发布 CRM 满意度调查", description = "发布指定的 CRM 满意度调查")
    @PutMapping("/crm/{id}/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> publishCrmSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            CrmSatisfactionSurvey survey = crmSurveyService.publishSurvey(id);
            return ResponseEntity.ok(ApiResponse.success("调查已发布", survey));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "发布调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "暂停 CRM 满意度调查", description = "暂停指定的 CRM 满意度调查")
    @PutMapping("/crm/{id}/pause")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> pauseCrmSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            CrmSatisfactionSurvey survey = crmSurveyService.pauseSurvey(id);
            return ResponseEntity.ok(ApiResponse.success("调查已暂停", survey));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "暂停调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "关闭 CRM 满意度调查", description = "关闭指定的 CRM 满意度调查")
    @PutMapping("/crm/{id}/close")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CrmSatisfactionSurvey>> closeCrmSurvey(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer id) {
        try {
            CrmSatisfactionSurvey survey = crmSurveyService.closeSurvey(id);
            return ResponseEntity.ok(ApiResponse.success("调查已关闭", survey));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "关闭调查失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "提交 CRM 调查回复", description = "用户提交 CRM 满意度调查回复")
    @PostMapping("/crm/{surveyId}/response")
    public ResponseEntity<ApiResponse<CrmSurveyResponse>> submitCrmResponse(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer surveyId,
            @Parameter(description = "回复信息") @Valid @RequestBody CrmSurveyResponse response) {
        try {
            response.setSurveyId(surveyId);
            CrmSurveyResponse submitted = crmSurveyService.submitResponse(response);
            return ResponseEntity.ok(ApiResponse.success("回复提交成功", submitted));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "提交回复失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取 CRM 调查统计信息", description = "获取指定 CRM 调查的统计数据")
    @GetMapping("/crm/{surveyId}/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCrmSurveyStatistics(
            @Parameter(description = "调查 ID", example = "1") @PathVariable Integer surveyId) {
        Map<String, Object> statistics = crmSurveyService.getSurveyStatistics(surveyId);
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @Operation(summary = "获取员工平均评分", description = "获取指定员工的平均满意度评分")
    @GetMapping("/crm/staff/{staffId}/average-rating")
    public ResponseEntity<ApiResponse<Double>> getStaffAverageRating(
            @Parameter(description = "员工 ID", example = "1") @PathVariable Integer staffId) {
        Double averageRating = crmSurveyService.getAverageScoreByStaff(staffId);
        return ResponseEntity.ok(ApiResponse.success(averageRating));
    }

    @Operation(summary = "按日期范围获取 CRM 调查列表", description = "根据日期范围获取 CRM 满意度调查列表")
    @GetMapping("/crm/date-range")
    public ResponseEntity<ApiResponse<List<CrmSatisfactionSurvey>>> getCrmSurveysByDateRange(
            @Parameter(description = "开始日期", example = "2024-01-01") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "结束日期", example = "2024-12-31") 
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<CrmSatisfactionSurvey> surveys = crmSurveyService.listByDateRange(startDate, endDate);
        return ResponseEntity.ok(ApiResponse.success(surveys));
    }
}
