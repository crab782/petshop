package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ChannelStatsDTO;
import com.petshop.dto.MarketingChannelDTO;
import com.petshop.dto.MarketingOverviewDTO;
import com.petshop.service.MarketingChannelService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@Tag(name = "平台 - 推广渠道管理", description = "平台营销推广渠道管理相关接口")
@RestController
@RequestMapping("/api/admin/operations/marketing")
@Validated
public class MarketingChannelController {

    @Autowired
    private MarketingChannelService marketingChannelService;

    @Operation(summary = "获取推广渠道列表", description = "获取所有推广渠道列表，支持分页和筛选")
    @GetMapping("/channels")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<MarketingChannelDTO>>> getChannels(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "渠道名称关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "渠道类型") @RequestParam(required = false) String type,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<MarketingChannelDTO> channelPage = marketingChannelService.searchChannels(keyword, type, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(channelPage));
    }

    @Operation(summary = "获取推广渠道详情", description = "根据渠道 ID 获取详细信息")
    @GetMapping("/channels/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> getChannel(
            @Parameter(description = "渠道 ID", example = "1") @PathVariable Integer id) {
        MarketingChannelDTO channel = marketingChannelService.getChannelById(id);
        return ResponseEntity.ok(ApiResponse.success(channel));
    }

    @Operation(summary = "创建推广渠道", description = "添加新的营销推广渠道")
    @PostMapping("/channels")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> createChannel(
            @Parameter(description = "渠道信息") @Valid @RequestBody MarketingChannelDTO channelDTO) {
        try {
            MarketingChannelDTO createdChannel = marketingChannelService.createChannel(channelDTO);
            return ResponseEntity.ok(ApiResponse.success("渠道创建成功", createdChannel));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新推广渠道", description = "更新营销推广渠道信息")
    @PutMapping("/channels/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> updateChannel(
            @Parameter(description = "渠道 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "渠道信息") @Valid @RequestBody MarketingChannelDTO channelDTO) {
        channelDTO.setId(id);
        try {
            MarketingChannelDTO updatedChannel = marketingChannelService.updateChannel(channelDTO);
            return ResponseEntity.ok(ApiResponse.success("渠道更新成功", updatedChannel));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除推广渠道", description = "删除指定的营销推广渠道")
    @DeleteMapping("/channels/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteChannel(
            @Parameter(description = "渠道 ID", example = "1") @PathVariable Integer id) {
        try {
            marketingChannelService.deleteChannel(id);
            return ResponseEntity.ok(ApiResponse.success("渠道删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除推广渠道", description = "批量删除营销推广渠道")
    @DeleteMapping("/channels/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> batchDeleteChannels(
            @Parameter(description = "渠道 ID 列表") @RequestBody List<Integer> ids) {
        try {
            marketingChannelService.batchDeleteChannels(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "启用推广渠道", description = "启用指定的营销推广渠道")
    @PutMapping("/channels/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> activateChannel(
            @Parameter(description = "渠道 ID", example = "1") @PathVariable Integer id) {
        try {
            MarketingChannelDTO channel = marketingChannelService.activateChannel(id);
            return ResponseEntity.ok(ApiResponse.success("渠道启用成功", channel));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "启用渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "禁用推广渠道", description = "禁用指定的营销推广渠道")
    @PutMapping("/channels/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MarketingChannelDTO>> deactivateChannel(
            @Parameter(description = "渠道 ID", example = "1") @PathVariable Integer id) {
        try {
            MarketingChannelDTO channel = marketingChannelService.deactivateChannel(id);
            return ResponseEntity.ok(ApiResponse.success("渠道禁用成功", channel));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "禁用渠道失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取渠道统计信息", description = "获取指定渠道的统计数据")
    @GetMapping("/channels/{id}/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ChannelStatsDTO>> getChannelStats(
            @Parameter(description = "渠道 ID", example = "1") @PathVariable Integer id) {
        ChannelStatsDTO stats = marketingChannelService.getChannelStatistics(id);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "获取营销概览", description = "获取所有营销渠道的整体统计数据")
    @GetMapping("/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MarketingOverviewDTO>> getMarketingOverview() {
        MarketingOverviewDTO overview = marketingChannelService.getMarketingOverview();
        return ResponseEntity.ok(ApiResponse.success(overview));
    }

    @Operation(summary = "分析渠道效果", description = "分析指定渠道的营销效果")
    @GetMapping("/channels/{id}/analyze")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzeChannel(
            @Parameter(description = "渠道 ID", example = "1") @PathVariable Integer id) {
        Map<String, Object> analysis = marketingChannelService.analyzeChannelEffectiveness(id);
        return ResponseEntity.ok(ApiResponse.success(analysis));
    }
}
