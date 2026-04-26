package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.GroupBuyingDTO;
import com.petshop.dto.GroupOrderDTO;
import com.petshop.service.GroupBuyingService;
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

@Tag(name = "平台 - 拼团管理", description = "平台拼团活动管理相关接口")
@RestController
@RequestMapping("/api/admin/operations/group-buying")
@Validated
public class GroupBuyingController {

    @Autowired
    private GroupBuyingService groupBuyingService;

    @Operation(summary = "获取拼团活动列表", description = "获取所有拼团活动列表，支持分页和筛选")
    @GetMapping
    public ResponseEntity<ApiResponse<Page<GroupBuyingDTO>>> getGroupBuyings(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<GroupBuyingDTO> pageResult = groupBuyingService.searchGroupBuyings(merchantId, keyword, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(pageResult));
    }

    @Operation(summary = "获取拼团活动详情", description = "根据活动 ID 获取详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> getGroupBuying(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        GroupBuyingDTO groupBuying = groupBuyingService.getGroupBuyingById(id);
        return ResponseEntity.ok(ApiResponse.success(groupBuying));
    }

    @Operation(summary = "创建拼团活动", description = "添加新的拼团活动")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> createGroupBuying(
            @Parameter(description = "活动信息") @Valid @RequestBody GroupBuyingDTO groupBuyingDTO) {
        try {
            GroupBuyingDTO created = groupBuyingService.createGroupBuying(groupBuyingDTO);
            return ResponseEntity.ok(ApiResponse.success("活动创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新拼团活动", description = "更新拼团活动信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> updateGroupBuying(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "活动信息") @Valid @RequestBody GroupBuyingDTO groupBuyingDTO) {
        groupBuyingDTO.setId(id);
        try {
            GroupBuyingDTO updated = groupBuyingService.updateGroupBuying(groupBuyingDTO);
            return ResponseEntity.ok(ApiResponse.success("活动更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除拼团活动", description = "删除指定的拼团活动")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteGroupBuying(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        try {
            groupBuyingService.deleteGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("活动删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除拼团活动", description = "批量删除拼团活动")
    @DeleteMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> batchDeleteGroupBuyings(
            @Parameter(description = "活动 ID 列表") @RequestBody List<Integer> ids) {
        try {
            groupBuyingService.batchDeleteGroupBuyings(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "开始拼团活动", description = "开始指定的拼团活动")
    @PutMapping("/{id}/start")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> startGroupBuying(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.startGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("活动已开始", groupBuying));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "开始活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "结束拼团活动", description = "结束指定的拼团活动")
    @PutMapping("/{id}/end")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> endGroupBuying(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.endGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("活动已结束", groupBuying));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "结束活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取拼团订单列表", description = "获取指定拼团活动的订单列表")
    @GetMapping("/{id}/orders")
    public ResponseEntity<ApiResponse<List<GroupOrderDTO>>> getGroupOrders(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        List<GroupOrderDTO> orders = groupBuyingService.getGroupOrders(id);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @Operation(summary = "获取拼团统计信息", description = "获取指定拼团活动的统计数据")
    @GetMapping("/{id}/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGroupBuyingStats(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        Map<String, Object> stats = groupBuyingService.getGroupBuyingStatistics(id);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
