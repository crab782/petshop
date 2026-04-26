package com.petshop.controller.admin.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.crm.CrmReputationIncentive;
import com.petshop.exception.BadRequestException;
import com.petshop.service.crm.CrmReputationIncentiveService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/admin/crm/reputation/incentives")
@Tag(name = "平台端 - 好评激励", description = "平台管理员管理好评激励策略")
@SecurityRequirement(name = "sessionAuth")
public class CrmReputationIncentiveController {

    @Resource
    private CrmReputationIncentiveService crmReputationIncentiveService;

    @Operation(summary = "获取激励列表", description = "获取好评激励策略列表，支持分页和筛选")
    @GetMapping
    public ResponseEntity<ApiResponse<Page<CrmReputationIncentive>>> getIncentiveList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "激励类型") @RequestParam(required = false) String type,
            @Parameter(description = "状态：active/inactive") @RequestParam(required = false) String status,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword) {
        try {
            Page<CrmReputationIncentive> incentivePage = crmReputationIncentiveService.getIncentivePage(
                    page, size, type, status, keyword);
            return ResponseEntity.ok(ApiResponse.success(incentivePage));
        } catch (Exception e) {
            log.error("获取激励列表失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取激励列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取激励详情", description = "根据 ID 获取激励策略详情")
    @GetMapping("/{incentiveId}")
    public ResponseEntity<ApiResponse<CrmReputationIncentive>> getIncentiveDetail(
            @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId) {
        try {
            CrmReputationIncentive incentive = crmReputationIncentiveService.getIncentiveById(incentiveId);
            return ResponseEntity.ok(ApiResponse.success(incentive));
        } catch (Exception e) {
            log.error("获取激励详情失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取激励详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建激励策略", description = "创建新的好评激励策略")
    @PostMapping
    public ResponseEntity<ApiResponse<CrmReputationIncentive>> createIncentive(
            @Parameter(description = "激励策略信息", required = true) @RequestBody CrmReputationIncentive incentive) {
        try {
            if (incentive.getName() == null || incentive.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "激励名称不能为空"));
            }

            CrmReputationIncentive created = crmReputationIncentiveService.createIncentive(incentive);
            return ResponseEntity.ok(ApiResponse.success("创建激励策略成功", created));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("创建激励策略失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "创建激励策略失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新激励策略", description = "更新现有的好评激励策略")
    @PutMapping("/{incentiveId}")
    public ResponseEntity<ApiResponse<CrmReputationIncentive>> updateIncentive(
            @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId,
            @Parameter(description = "激励策略信息", required = true) @RequestBody CrmReputationIncentive incentive) {
        try {
            if (incentive.getName() == null || incentive.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "激励名称不能为空"));
            }

            incentive.setId(incentiveId);
            CrmReputationIncentive updated = crmReputationIncentiveService.updateIncentive(incentive);
            return ResponseEntity.ok(ApiResponse.success("更新激励策略成功", updated));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            log.error("更新激励策略失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "更新激励策略失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除激励策略", description = "删除指定的好评激励策略")
    @DeleteMapping("/{incentiveId}")
    public ResponseEntity<ApiResponse<Boolean>> deleteIncentive(
            @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId) {
        try {
            crmReputationIncentiveService.deleteIncentive(incentiveId);
            return ResponseEntity.ok(ApiResponse.success("删除激励策略成功", true));
        } catch (Exception e) {
            log.error("删除激励策略失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "删除激励策略失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除激励策略", description = "批量删除指定的好评激励策略")
    @DeleteMapping("/batch")
    public ResponseEntity<ApiResponse<Boolean>> batchDeleteIncentives(
            @Parameter(description = "激励 ID 列表", required = true) @RequestBody List<Integer> ids) {
        try {
            crmReputationIncentiveService.batchDeleteIncentives(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除激励策略成功", true));
        } catch (Exception e) {
            log.error("批量删除激励策略失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "批量删除激励策略失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "启用激励策略", description = "启用指定的好评激励策略")
    @PutMapping("/{incentiveId}/enable")
    public ResponseEntity<ApiResponse<CrmReputationIncentive>> enableIncentive(
            @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId) {
        try {
            CrmReputationIncentive incentive = crmReputationIncentiveService.enableIncentive(incentiveId);
            return ResponseEntity.ok(ApiResponse.success("启用激励策略成功", incentive));
        } catch (Exception e) {
            log.error("启用激励策略失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "启用激励策略失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "禁用激励策略", description = "禁用指定的好评激励策略")
    @PutMapping("/{incentiveId}/disable")
    public ResponseEntity<ApiResponse<CrmReputationIncentive>> disableIncentive(
            @Parameter(description = "激励 ID", required = true) @PathVariable Integer incentiveId) {
        try {
            CrmReputationIncentive incentive = crmReputationIncentiveService.disableIncentive(incentiveId);
            return ResponseEntity.ok(ApiResponse.success("禁用激励策略成功", incentive));
        } catch (Exception e) {
            log.error("禁用激励策略失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "禁用激励策略失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取活跃激励列表", description = "获取当前活跃的激励策略列表")
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<CrmReputationIncentive>>> getActiveIncentives() {
        try {
            List<CrmReputationIncentive> incentives = crmReputationIncentiveService.getActiveIncentives();
            return ResponseEntity.ok(ApiResponse.success(incentives));
        } catch (Exception e) {
            log.error("获取活跃激励列表失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取活跃激励列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取激励统计", description = "获取激励策略统计数据")
    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getIncentiveStatistics() {
        try {
            Map<String, Object> stats = crmReputationIncentiveService.getIncentiveStatistics();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            log.error("获取激励统计失败", e);
            return ResponseEntity.internalServerError()
                    .body(ApiResponse.error(500, "获取激励统计失败：" + e.getMessage()));
        }
    }
}
