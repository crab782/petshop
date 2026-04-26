package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.CommissionStatsDTO;
import com.petshop.dto.DistributionDTO;
import com.petshop.dto.DistributionOrderDTO;
import com.petshop.dto.DistributionTreeDTO;
import com.petshop.dto.PageResponse;
import com.petshop.dto.WithdrawalDTO;
import com.petshop.service.DistributionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/distribution")
@Tag(name = "分销管理 API", description = "面向平台管理员的分销管理接口")
public class DistributionController {

    @Autowired
    private DistributionService distributionService;

    @Operation(summary = "获取分销商分页列表", description = "获取所有分销商的分页列表，支持分页和排序")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<DistributionDTO>>> getDistributors(
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<DistributionDTO> distributorPage = distributionService.getDistributors(pageable);
            
            PageResponse<DistributionDTO> response = PageResponse.<DistributionDTO>builder()
                    .data(distributorPage.getContent())
                    .total(distributorPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(distributorPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分销商列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分销商详情", description = "根据用户 ID 获取分销商的详细信息")
    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<DistributionDTO>> getDistributionByUserId(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        try {
            DistributionDTO distribution = distributionService.getDistributionByUserId(userId);
            if (distribution == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分销商不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(distribution));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分销商详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建分销商", description = "创建新的分销商")
    @PostMapping
    public ResponseEntity<ApiResponse<DistributionDTO>> createDistributor(
            @Parameter(description = "分销商信息", required = true) @RequestBody DistributionDTO distributionDTO) {
        try {
            DistributionDTO created = distributionService.createDistributor(distributionDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新分销商", description = "根据用户 ID 更新分销商信息")
    @PutMapping("/{userId}")
    public ResponseEntity<ApiResponse<DistributionDTO>> updateDistributor(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "分销商信息", required = true) @RequestBody DistributionDTO distributionDTO) {
        try {
            distributionDTO.setId(userId);
            DistributionDTO updated = distributionService.updateDistributor(distributionDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除分销商", description = "根据用户 ID 删除分销商")
    @DeleteMapping("/{userId}")
    public ResponseEntity<ApiResponse<Void>> deleteDistributor(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        try {
            distributionService.deleteDistributor(userId);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "激活分销商", description = "激活指定的分销商")
    @PutMapping("/{userId}/activate")
    public ResponseEntity<ApiResponse<DistributionDTO>> activateDistributor(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        try {
            DistributionDTO distribution = distributionService.activateDistributor(userId);
            return ResponseEntity.ok(ApiResponse.success("激活成功", distribution));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "激活分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "停用分销商", description = "停用指定的分销商")
    @PutMapping("/{userId}/deactivate")
    public ResponseEntity<ApiResponse<DistributionDTO>> deactivateDistributor(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        try {
            DistributionDTO distribution = distributionService.deactivateDistributor(userId);
            return ResponseEntity.ok(ApiResponse.success("停用成功", distribution));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "停用分销商失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建分销订单", description = "创建分销订单记录")
    @PostMapping("/order")
    public ResponseEntity<ApiResponse<DistributionOrderDTO>> createDistributionOrder(
            @Parameter(description = "订单 ID", required = true) @RequestParam Integer orderId,
            @Parameter(description = "用户 ID", required = true) @RequestParam Integer userId) {
        try {
            DistributionOrderDTO order = distributionService.createDistributionOrder(orderId, userId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", order));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建分销订单失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分销订单列表", description = "获取指定分销商的所有订单")
    @GetMapping("/{userId}/orders")
    public ResponseEntity<ApiResponse<List<DistributionOrderDTO>>> getDistributionOrders(
            @Parameter(description = "分销商用户 ID", required = true) @PathVariable Integer userId) {
        try {
            List<DistributionOrderDTO> orders = distributionService.getDistributionOrders(userId);
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分销订单列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分销订单历史", description = "获取指定分销商的订单历史记录")
    @GetMapping("/{userId}/orders/history")
    public ResponseEntity<ApiResponse<PageResponse<DistributionOrderDTO>>> getDistributionOrderHistory(
            @Parameter(description = "分销商用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<DistributionOrderDTO> orderPage = distributionService.getDistributionOrderHistory(userId, pageable);
            
            PageResponse<DistributionOrderDTO> response = PageResponse.<DistributionOrderDTO>builder()
                    .data(orderPage.getContent())
                    .total(orderPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(orderPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分销订单历史失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建提现申请", description = "创建分销商的提现申请")
    @PostMapping("/withdrawal")
    public ResponseEntity<ApiResponse<WithdrawalDTO>> createWithdrawal(
            @Parameter(description = "提现申请信息", required = true) @RequestBody WithdrawalDTO withdrawalDTO) {
        try {
            WithdrawalDTO withdrawal = distributionService.createWithdrawal(withdrawalDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", withdrawal));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建提现申请失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "处理提现申请", description = "平台管理员处理分销商的提现申请")
    @PutMapping("/withdrawal/{withdrawalId}/process")
    public ResponseEntity<ApiResponse<WithdrawalDTO>> processWithdrawal(
            @Parameter(description = "提现申请 ID", required = true) @PathVariable Integer withdrawalId,
            @Parameter(description = "管理员 ID", required = true) @RequestParam Integer adminId,
            @Parameter(description = "处理备注") @RequestParam(required = false) String remark) {
        try {
            WithdrawalDTO withdrawal = distributionService.processWithdrawal(withdrawalId, adminId, remark);
            return ResponseEntity.ok(ApiResponse.success("处理成功", withdrawal));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "处理提现申请失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批准提现申请", description = "批准分销商的提现申请")
    @PutMapping("/withdrawal/{withdrawalId}/approve")
    public ResponseEntity<ApiResponse<WithdrawalDTO>> approveWithdrawal(
            @Parameter(description = "提现申请 ID", required = true) @PathVariable Integer withdrawalId,
            @Parameter(description = "管理员 ID", required = true) @RequestParam Integer adminId) {
        try {
            WithdrawalDTO withdrawal = distributionService.approveWithdrawal(withdrawalId, adminId);
            return ResponseEntity.ok(ApiResponse.success("批准成功", withdrawal));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批准提现申请失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "拒绝提现申请", description = "拒绝分销商的提现申请")
    @PutMapping("/withdrawal/{withdrawalId}/reject")
    public ResponseEntity<ApiResponse<WithdrawalDTO>> rejectWithdrawal(
            @Parameter(description = "提现申请 ID", required = true) @PathVariable Integer withdrawalId,
            @Parameter(description = "管理员 ID", required = true) @RequestParam Integer adminId,
            @Parameter(description = "拒绝原因", required = true) @RequestParam String reason) {
        try {
            WithdrawalDTO withdrawal = distributionService.rejectWithdrawal(withdrawalId, adminId, reason);
            return ResponseEntity.ok(ApiResponse.success("拒绝成功", withdrawal));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "拒绝提现申请失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取提现申请分页列表", description = "获取所有提现申请的分页列表")
    @GetMapping("/withdrawals")
    public ResponseEntity<ApiResponse<PageResponse<WithdrawalDTO>>> getWithdrawals(
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<WithdrawalDTO> withdrawalPage = distributionService.getWithdrawals(pageable);
            
            PageResponse<WithdrawalDTO> response = PageResponse.<WithdrawalDTO>builder()
                    .data(withdrawalPage.getContent())
                    .total(withdrawalPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(withdrawalPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取提现申请列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "搜索提现申请", description = "根据状态和关键字搜索提现申请")
    @GetMapping("/withdrawals/search")
    public ResponseEntity<ApiResponse<PageResponse<WithdrawalDTO>>> searchWithdrawals(
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<WithdrawalDTO> withdrawalPage = distributionService.searchWithdrawals(status, keyword, pageable);
            
            PageResponse<WithdrawalDTO> response = PageResponse.<WithdrawalDTO>builder()
                    .data(withdrawalPage.getContent())
                    .total(withdrawalPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(withdrawalPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索提现申请失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取佣金统计信息", description = "获取指定分销商的佣金统计数据")
    @GetMapping("/{userId}/commission-stats")
    public ResponseEntity<ApiResponse<CommissionStatsDTO>> getCommissionStatistics(
            @Parameter(description = "分销商用户 ID", required = true) @PathVariable Integer userId) {
        try {
            CommissionStatsDTO stats = distributionService.getCommissionStatistics(userId);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取佣金统计信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分销树", description = "获取指定分销商的下级分销树结构")
    @GetMapping("/{userId}/tree")
    public ResponseEntity<ApiResponse<DistributionTreeDTO>> getDistributionTree(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId) {
        try {
            DistributionTreeDTO tree = distributionService.getDistributionTree(userId);
            return ResponseEntity.ok(ApiResponse.success(tree));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分销树失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取分销概览", description = "获取整个分销系统的概览数据")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDistributionOverview() {
        try {
            Map<String, Object> overview = distributionService.getDistributionOverview();
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分销概览失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取下级分销商列表", description = "获取指定分销商的所有下级分销商")
    @GetMapping("/{userId}/subordinates")
    public ResponseEntity<ApiResponse<List<DistributionDTO>>> getSubDistributors(
            @Parameter(description = "分销商用户 ID", required = true) @PathVariable Integer userId) {
        try {
            List<DistributionDTO> subordinates = distributionService.getSubDistributors(userId);
            return ResponseEntity.ok(ApiResponse.success(subordinates));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取下级分销商列表失败：" + e.getMessage()));
        }
    }
}
