package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.api.ApiApplicationAuditRequest;
import com.petshop.dto.api.ApiApplicationRequest;
import com.petshop.entity.api.ApiApplication;
import com.petshop.service.api.ApiApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/api-applications")
@Tag(name = "API应用管理", description = "API应用申请、审核、查询和管理接口")
public class ApiApplicationController {

    @Autowired
    private ApiApplicationService apiApplicationService;

    @PostMapping
    @Operation(summary = "创建API应用申请", description = "用户或商家申请创建新的API应用")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "申请创建成功"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "请求参数错误")
    })
    public ResponseEntity<ApiResponse<ApiApplication>> createApplication(
            @Valid @RequestBody ApiApplicationRequest request,
            @Parameter(description = "用户ID") @RequestParam Integer userId,
            @Parameter(description = "所有者类型：user-用户，merchant-商家") @RequestParam(required = false, defaultValue = "user") String ownerType) {
        try {
            ApiApplication application = apiApplicationService.createApplication(request, userId, ownerType);
            return ResponseEntity.ok(ApiResponse.success("API应用申请创建成功", application));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @PutMapping("/{id}/audit")
    @Operation(summary = "审核API应用", description = "管理员审核API应用申请，审核通过后自动生成AppID和密钥")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "审核成功"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "请求参数错误"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "应用不存在")
    })
    public ResponseEntity<ApiResponse<ApiApplication>> auditApplication(
            @Parameter(description = "应用ID", required = true) @PathVariable Integer id,
            @Valid @RequestBody ApiApplicationAuditRequest request,
            @Parameter(description = "审核人ID") @RequestParam Integer auditorId) {
        try {
            ApiApplication application = apiApplicationService.auditApplication(id, request, auditorId);
            return ResponseEntity.ok(ApiResponse.success("审核完成", application));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    @Operation(summary = "获取应用详情", description = "根据应用ID获取API应用的详细信息")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "获取成功"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "应用不存在")
    })
    public ResponseEntity<ApiResponse<ApiApplication>> getApplicationById(
            @Parameter(description = "应用ID", required = true) @PathVariable Integer id) {
        try {
            ApiApplication application = apiApplicationService.getApplicationById(id);
            return ResponseEntity.ok(ApiResponse.success(application));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "获取用户应用列表", description = "获取指定用户或商家的所有API应用列表")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "获取成功")
    })
    public ResponseEntity<ApiResponse<List<ApiApplication>>> getApplicationsByUserId(
            @Parameter(description = "用户ID或商家ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "所有者类型：user-用户，merchant-商家") @RequestParam(required = false) String ownerType) {
        List<ApiApplication> applications = apiApplicationService.getApplicationsByOwnerId(userId, ownerType);
        return ResponseEntity.ok(ApiResponse.success(applications));
    }

    @GetMapping("/pending")
    @Operation(summary = "获取待审核应用列表", description = "获取所有待审核状态的API应用列表")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "获取成功")
    })
    public ResponseEntity<ApiResponse<List<ApiApplication>>> getPendingApplications() {
        List<ApiApplication> applications = apiApplicationService.getPendingApplications();
        return ResponseEntity.ok(ApiResponse.success(applications));
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "根据状态获取应用列表", description = "获取指定状态的API应用列表")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "获取成功")
    })
    public ResponseEntity<ApiResponse<List<ApiApplication>>> getApplicationsByStatus(
            @Parameter(description = "应用状态：pending-待审核，approved-已通过，rejected-已拒绝，suspended-已暂停", required = true) 
            @PathVariable String status) {
        List<ApiApplication> applications = apiApplicationService.getApplicationsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(applications));
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "更新应用状态", description = "更新API应用的状态（暂停/恢复）")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "更新成功"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "请求参数错误"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "应用不存在")
    })
    public ResponseEntity<ApiResponse<Boolean>> updateApplicationStatus(
            @Parameter(description = "应用ID", required = true) @PathVariable Integer id,
            @Parameter(description = "状态：approved-恢复，suspended-暂停", required = true) @RequestParam String status) {
        try {
            boolean result = apiApplicationService.updateApplicationStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("状态更新成功", result));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }

    @GetMapping
    @Operation(summary = "获取所有应用列表", description = "获取所有API应用列表")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "获取成功")
    })
    public ResponseEntity<ApiResponse<List<ApiApplication>>> getAllApplications() {
        List<ApiApplication> applications = apiApplicationService.list();
        return ResponseEntity.ok(ApiResponse.success(applications));
    }
}
