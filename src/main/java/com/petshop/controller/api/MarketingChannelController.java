package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ChannelStatsDTO;
import com.petshop.dto.MarketingChannelDTO;
import com.petshop.dto.MarketingOverviewDTO;
import com.petshop.dto.PageResponse;
import com.petshop.service.MarketingChannelService;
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

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/marketing-channels")
@Tag(name = "推广渠道管理 API", description = "面向平台管理员的推广渠道管理接口")
public class MarketingChannelController {

    @Autowired
    private MarketingChannelService marketingChannelService;

    @Operation(summary = "获取推广渠道分页列表", description = "获取所有推广渠道的分页列表，支持分页和排序")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>> getChannels(
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<MarketingChannelDTO> channelPage = marketingChannelService.getChannels(pageable);
            
            PageResponse<MarketingChannelDTO> response = PageResponse.<MarketingChannelDTO>builder()
                    .data(channelPage.getContent())
                    .total(channelPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(channelPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推广渠道列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "搜索推广渠道", description = "根据关键字、类型和状态搜索推广渠道")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<MarketingChannelDTO>>> searchChannels(
            @Parameter(description = "搜索关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "渠道类型") @RequestParam(required = false) String type,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<MarketingChannelDTO> channelPage = marketingChannelService.searchChannels(keyword, type, status, pageable);
            
            PageResponse<MarketingChannelDTO> response = PageResponse.<MarketingChannelDTO>builder()
                    .data(channelPage.getContent())
                    .total(channelPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(channelPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索推广渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取推广渠道详情", description = "根据 ID 获取推广渠道的详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> getChannelById(
            @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id) {
        try {
            MarketingChannelDTO channel = marketingChannelService.getChannelById(id);
            if (channel == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "推广渠道不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(channel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推广渠道详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建推广渠道", description = "创建新的推广渠道")
    @PostMapping
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> createChannel(
            @Parameter(description = "推广渠道信息", required = true) @RequestBody MarketingChannelDTO channelDTO) {
        try {
            MarketingChannelDTO created = marketingChannelService.createChannel(channelDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建推广渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新推广渠道", description = "根据 ID 更新推广渠道信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> updateChannel(
            @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "推广渠道信息", required = true) @RequestBody MarketingChannelDTO channelDTO) {
        try {
            channelDTO.setId(id);
            MarketingChannelDTO updated = marketingChannelService.updateChannel(channelDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新推广渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除推广渠道", description = "根据 ID 删除推广渠道")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteChannel(
            @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id) {
        try {
            marketingChannelService.deleteChannel(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除推广渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除推广渠道", description = "批量删除多个推广渠道")
    @DeleteMapping("/batch")
    public ResponseEntity<ApiResponse<Void>> batchDeleteChannels(
            @Parameter(description = "推广渠道 ID 列表", required = true) @RequestBody List<Integer> ids) {
        try {
            marketingChannelService.batchDeleteChannels(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除推广渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "激活推广渠道", description = "激活指定的推广渠道")
    @PutMapping("/{id}/activate")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> activateChannel(
            @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id) {
        try {
            MarketingChannelDTO channel = marketingChannelService.activateChannel(id);
            return ResponseEntity.ok(ApiResponse.success("激活成功", channel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "激活推广渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "停用推广渠道", description = "停用指定的推广渠道")
    @PutMapping("/{id}/deactivate")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> deactivateChannel(
            @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id) {
        try {
            MarketingChannelDTO channel = marketingChannelService.deactivateChannel(id);
            return ResponseEntity.ok(ApiResponse.success("停用成功", channel));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "停用推广渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取推广渠道统计信息", description = "获取指定推广渠道的统计数据")
    @GetMapping("/{id}/stats")
    public ResponseEntity<ApiResponse<ChannelStatsDTO>> getChannelStatistics(
            @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id) {
        try {
            ChannelStatsDTO stats = marketingChannelService.getChannelStatistics(id);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取推广渠道统计信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取营销概览", description = "获取所有推广渠道的整体营销数据概览")
    @GetMapping("/overview")
    public ResponseEntity<ApiResponse<MarketingOverviewDTO>> getMarketingOverview() {
        try {
            MarketingOverviewDTO overview = marketingChannelService.getMarketingOverview();
            return ResponseEntity.ok(ApiResponse.success(overview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取营销概览失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "按日期范围获取渠道统计", description = "获取指定日期范围内的推广渠道统计数据")
    @GetMapping("/stats/date-range")
    public ResponseEntity<ApiResponse<List<ChannelStatsDTO>>> getChannelStatsByDateRange(
            @Parameter(description = "开始日期（YYYY-MM-DD）", required = true) @RequestParam String startDate,
            @Parameter(description = "结束日期（YYYY-MM-DD）", required = true) @RequestParam String endDate) {
        try {
            List<ChannelStatsDTO> stats = marketingChannelService.getChannelStatsByDateRange(startDate, endDate);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取日期范围统计失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "分析渠道效果", description = "分析指定推广渠道的效果数据")
    @GetMapping("/{id}/analyze")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzeChannelEffectiveness(
            @Parameter(description = "推广渠道 ID", required = true) @PathVariable Integer id) {
        try {
            Map<String, Object> analysis = marketingChannelService.analyzeChannelEffectiveness(id);
            return ResponseEntity.ok(ApiResponse.success(analysis));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "分析渠道效果失败：" + e.getMessage()));
        }
    }
}
