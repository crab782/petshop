package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.PriceGuideDTO;
import com.petshop.dto.pms.PriceGuideRequest;
import com.petshop.dto.pms.PriceStatisticsDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 定价指导控制器
 * 用于管理服务的价格指导信息
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/service/price-guides")
@Tag(name = "定价指导管理", description = "定价指导管理相关接口")
public class PmsPriceGuideController {

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:service:price:list')")
    @Operation(summary = "获取定价列表", description = "获取服务定价指导列表")
    public ApiResponse<List<PriceGuideDTO>> getPriceGuideList(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取定价指导列表，categoryId: {}, status: {}, page: {}, size: {}", categoryId, status, page, size);
        try {
            List<PriceGuideDTO> priceGuideList = List.of();
            return ApiResponse.success(priceGuideList);
        } catch (Exception e) {
            log.error("获取定价指导列表失败", e);
            return ApiResponse.error("获取定价列表失败：" + e.getMessage());
        }
    }

    @PostMapping
    @PreAuthorize("hasAuthority('admin:pms:service:price:create')")
    @Operation(summary = "创建定价", description = "创建新的服务定价指导")
    public ApiResponse<PriceGuideDTO> createPriceGuide(
            @Validated @RequestBody PriceGuideRequest request
    ) {
        log.info("创建定价指导，serviceId: {}, price: {}", request.getServiceId(), request.getPrice());
        try {
            PriceGuideDTO priceGuide = new PriceGuideDTO();
            return ApiResponse.success(priceGuide);
        } catch (Exception e) {
            log.error("创建定价指导失败", e);
            return ApiResponse.error("创建定价失败：" + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:service:price:update')")
    @Operation(summary = "更新定价", description = "更新服务定价指导")
    public ApiResponse<PriceGuideDTO> updatePriceGuide(
            @Parameter(description = "定价 ID") @PathVariable Long id,
            @Validated @RequestBody PriceGuideRequest request
    ) {
        log.info("更新定价指导，id: {}, price: {}", id, request.getPrice());
        try {
            PriceGuideDTO priceGuide = new PriceGuideDTO();
            return ApiResponse.success(priceGuide);
        } catch (Exception e) {
            log.error("更新定价指导失败，id: {}", id, e);
            return ApiResponse.error("更新定价失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:service:price:delete')")
    @Operation(summary = "删除定价", description = "删除服务定价指导")
    public ApiResponse<Void> deletePriceGuide(
            @Parameter(description = "定价 ID") @PathVariable Long id
    ) {
        log.info("删除定价指导，id: {}", id);
        try {
            return ApiResponse.success("删除定价成功");
        } catch (Exception e) {
            log.error("删除定价指导失败，id: {}", id, e);
            return ApiResponse.error("删除定价失败：" + e.getMessage());
        }
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasAuthority('admin:pms:service:price:statistics')")
    @Operation(summary = "获取价格统计", description = "获取服务价格统计信息")
    public ApiResponse<PriceStatisticsDTO> getPriceStatistics(
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String dateRange
    ) {
        log.info("获取价格统计，categoryId: {}, dateRange: {}", categoryId, dateRange);
        try {
            PriceStatisticsDTO statistics = new PriceStatisticsDTO();
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取价格统计失败", e);
            return ApiResponse.error("获取价格统计失败：" + e.getMessage());
        }
    }
}
