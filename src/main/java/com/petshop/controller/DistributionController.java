package com.petshop.controller;

import com.petshop.dto.*;
import com.petshop.service.DistributionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@Tag(name = "平台 - 分销管理", description = "平台分销系统管理相关接口")
@RestController
@RequestMapping("/api/admin/operations/distribution")
@Validated
public class DistributionController {

    @Autowired
    private DistributionService distributionService;

    @Operation(summary = "获取分销商列表", description = "获取所有分销商列表，支持分页")
    @GetMapping("/distributors")
    public ResponseEntity<ApiResponse<Page<DistributionDTO>>> getDistributors(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<DistributionDTO> pageResult = distributionService.getDistributors(pageable);
        return ResponseEntity.ok(ApiResponse.success(pageResult));
    }

    @Operation(summary = "获取分销商详情", description = "根据用户 ID 获取分销商详细信息")
    @GetMapping("/distributors/{userId}")
    public ResponseEntity<ApiResponse<DistributionDTO>> getDistributor(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        DistributionDTO distributor = distributionService.getDistributionByUserId(userId);
        if (distributor == null) {
            return ResponseEntity.ok(ApiResponse.error(404, "分销商不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(distributor));
    }

    @Operation(summary = "创建分销商", description = "添加新的分销商")
    @PostMapping("/distributors")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DistributionDTO>> createDistributor(
            @Parameter(description = "分销商信息") @Valid @RequestBody DistributionDTO distributionDTO) {
        try {
            DistributionDTO created = distributionService.createDistributor(distributionDTO);
            return ResponseEntity.ok(ApiResponse.success("分销商创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新分销商", description = "更新分销商信息")
    @PutMapping("/distributors/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DistributionDTO>> updateDistributor(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId,
            @Parameter(description = "分销商信息") @Valid @RequestBody DistributionDTO distributionDTO) {
        try {
            distributionDTO.setUserId(userId);
            DistributionDTO updated = distributionService.updateDistributor(distributionDTO);
            return ResponseEntity.ok(ApiResponse.success("分销商更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除分销商", description = "删除指定的分销商")
    @DeleteMapping("/distributors/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteDistributor(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        try {
            distributionService.deleteDistributor(userId);
            return ResponseEntity.ok(ApiResponse.success("分销商删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "启用分销商", description = "启用指定的分销商")
    @PutMapping("/distributors/{userId}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DistributionDTO>> activateDistributor(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        try {
            DistributionDTO distributor = distributionService.activateDistributor(userId);
            return ResponseEntity.ok(ApiResponse.success("分销商已启用", distributor));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "启用分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "禁用分销商", description = "禁用指定的分销商")
    @PutMapping("/distributors/{userId}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<DistributionDTO>> deactivateDistributor(
            @Parameter(description = "用户 ID", example = "1") @PathVariable Integer userId) {
        try {
            DistributionDTO distributor = distributionService.deactivateDistributor(userId);
            return ResponseEntity.ok(ApiResponse.success("分销商已禁用", distributor));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "禁用分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分销订单列表", description = "获取指定分销商的订单列表")
    @GetMapping("/distributors/{userId}/orders")
    public ResponseEntity<ApiResponse<List<DistributionOrderDTO>>> getDistributionOrders(
            @Parameter(description = "分销商 ID", example = "1") @PathVariable Integer userId) {
        List<DistributionOrderDTO> orders = distributionService.getDistributionOrders(userId);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @Operation(summary = "获取分销统计信息", description = "获取指定分销商的统计数据")
    @GetMapping("/distributors/{userId}/stats")
    public ResponseEntity<ApiResponse<CommissionStatsDTO>> getDistributionStats(
            @Parameter(description = "分销商 ID", example = "1") @PathVariable Integer userId) {
        CommissionStatsDTO stats = distributionService.getCommissionStatistics(userId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "获取分销树", description = "获取指定分销商的下级分销树")
    @GetMapping("/distributors/{userId}/tree")
    public ResponseEntity<ApiResponse<DistributionTreeDTO>> getDistributionTree(
            @Parameter(description = "分销商 ID", example = "1") @PathVariable Integer userId) {
        DistributionTreeDTO tree = distributionService.getDistributionTree(userId);
        return ResponseEntity.ok(ApiResponse.success(tree));
    }

    @Operation(summary = "获取提现申请列表", description = "获取所有提现申请列表，支持分页")
    @GetMapping("/withdrawals")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<WithdrawalDTO>>> getWithdrawals(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<WithdrawalDTO> pageResult = distributionService.getWithdrawals(pageable);
        return ResponseEntity.ok(ApiResponse.success(pageResult));
    }

    @Operation(summary = "搜索提现申请", description = "根据状态和关键字搜索提现申请")
    @GetMapping("/withdrawals/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<WithdrawalDTO>>> searchWithdrawals(
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<WithdrawalDTO> pageResult = distributionService.searchWithdrawals(status, keyword, pageable);
        return ResponseEntity.ok(ApiResponse.success(pageResult));
    }

    @Operation(summary = "审核通过提现", description = "审核通过提现申请")
    @PutMapping("/withdrawals/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WithdrawalDTO>> approveWithdrawal(
            @Parameter(description = "提现 ID", example = "1") @PathVariable Integer id) {
        try {
            WithdrawalDTO withdrawal = distributionService.approveWithdrawal(id, 1);
            return ResponseEntity.ok(ApiResponse.success("提现已批准", withdrawal));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批准提现失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "审核拒绝提现", description = "审核拒绝提现申请")
    @PutMapping("/withdrawals/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<WithdrawalDTO>> rejectWithdrawal(
            @Parameter(description = "提现 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "拒绝原因") @RequestParam String reason) {
        try {
            WithdrawalDTO withdrawal = distributionService.rejectWithdrawal(id, 1, reason);
            return ResponseEntity.ok(ApiResponse.success("提现已拒绝", withdrawal));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "拒绝提现失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分销概览", description = "获取分销系统的整体统计数据")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDistributionOverview() {
        Map<String, Object> overview = distributionService.getDistributionOverview();
        return ResponseEntity.ok(ApiResponse.success(overview));
    }
}
