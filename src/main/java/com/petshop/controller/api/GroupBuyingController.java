package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.GroupBuyingDTO;
import com.petshop.dto.GroupOrderDTO;
import com.petshop.dto.PageResponse;
import com.petshop.service.GroupBuyingService;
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
@RequestMapping("/api/admin/group-buying")
@Tag(name = "拼团活动管理 API", description = "面向平台管理员的拼团活动管理接口")
public class GroupBuyingController {

    @Autowired
    private GroupBuyingService groupBuyingService;

    @Operation(summary = "获取拼团活动分页列表", description = "获取所有拼团活动的分页列表，支持分页和排序")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<GroupBuyingDTO>>> getGroupBuyings(
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<GroupBuyingDTO> groupBuyingPage = groupBuyingService.getGroupBuyings(pageable);
            
            PageResponse<GroupBuyingDTO> response = PageResponse.<GroupBuyingDTO>builder()
                    .data(groupBuyingPage.getContent())
                    .total(groupBuyingPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(groupBuyingPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团活动列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "搜索拼团活动", description = "根据商家 ID、关键字和状态搜索拼团活动")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<GroupBuyingDTO>>> searchGroupBuyings(
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<GroupBuyingDTO> groupBuyingPage = groupBuyingService.searchGroupBuyings(merchantId, keyword, status, pageable);
            
            PageResponse<GroupBuyingDTO> response = PageResponse.<GroupBuyingDTO>builder()
                    .data(groupBuyingPage.getContent())
                    .total(groupBuyingPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(groupBuyingPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索拼团活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取拼团活动详情", description = "根据 ID 获取拼团活动的详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> getGroupBuyingById(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id) {
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.getGroupBuyingById(id);
            if (groupBuying == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "拼团活动不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(groupBuying));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团活动详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建拼团活动", description = "创建新的拼团活动")
    @PostMapping
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> createGroupBuying(
            @Parameter(description = "拼团活动信息", required = true) @RequestBody GroupBuyingDTO groupBuyingDTO) {
        try {
            GroupBuyingDTO created = groupBuyingService.createGroupBuying(groupBuyingDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建拼团活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新拼团活动", description = "根据 ID 更新拼团活动信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> updateGroupBuying(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "拼团活动信息", required = true) @RequestBody GroupBuyingDTO groupBuyingDTO) {
        try {
            groupBuyingDTO.setId(id);
            GroupBuyingDTO updated = groupBuyingService.updateGroupBuying(groupBuyingDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新拼团活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除拼团活动", description = "根据 ID 删除拼团活动")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteGroupBuying(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id) {
        try {
            groupBuyingService.deleteGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除拼团活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除拼团活动", description = "批量删除多个拼团活动")
    @DeleteMapping("/batch")
    public ResponseEntity<ApiResponse<Void>> batchDeleteGroupBuyings(
            @Parameter(description = "拼团活动 ID 列表", required = true) @RequestBody List<Integer> ids) {
        try {
            groupBuyingService.batchDeleteGroupBuyings(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除拼团活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "开始拼团活动", description = "开始指定的拼团活动")
    @PutMapping("/{id}/start")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> startGroupBuying(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id) {
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.startGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("活动已启动", groupBuying));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "启动拼团活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "结束拼团活动", description = "结束指定的拼团活动")
    @PutMapping("/{id}/end")
    public ResponseEntity<ApiResponse<GroupBuyingDTO>> endGroupBuying(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id) {
        try {
            GroupBuyingDTO groupBuying = groupBuyingService.endGroupBuying(id);
            return ResponseEntity.ok(ApiResponse.success("活动已结束", groupBuying));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "结束拼团活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "参与拼团", description = "用户参与指定的拼团活动")
    @PostMapping("/{id}/join")
    public ResponseEntity<ApiResponse<GroupOrderDTO>> joinGroupBuying(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "用户 ID", required = true) @RequestParam Integer userId) {
        try {
            GroupOrderDTO groupOrder = groupBuyingService.joinGroupBuying(id, userId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("参团成功", groupOrder));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "参与拼团失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取拼团订单列表", description = "获取指定拼团活动的所有订单")
    @GetMapping("/{id}/orders")
    public ResponseEntity<ApiResponse<List<GroupOrderDTO>>> getGroupOrders(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id) {
        try {
            List<GroupOrderDTO> orders = groupBuyingService.getGroupOrders(id);
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团订单列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取拼团活动统计信息", description = "获取指定拼团活动的统计数据")
    @GetMapping("/{id}/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getGroupBuyingStatistics(
            @Parameter(description = "拼团活动 ID", required = true) @PathVariable Integer id) {
        try {
            Map<String, Object> stats = groupBuyingService.getGroupBuyingStatistics(id);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团活动统计信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取用户拼团历史", description = "获取指定用户的拼团订单历史记录")
    @GetMapping("/user/{userId}/history")
    public ResponseEntity<ApiResponse<PageResponse<GroupOrderDTO>>> getGroupOrderHistory(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<GroupOrderDTO> orderPage = groupBuyingService.getGroupOrderHistory(userId, pageable);
            
            PageResponse<GroupOrderDTO> response = PageResponse.<GroupOrderDTO>builder()
                    .data(orderPage.getContent())
                    .total(orderPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(orderPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取拼团历史失败：" + e.getMessage()));
        }
    }
}
