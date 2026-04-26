package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.service.FlashSaleService;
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

@Tag(name = "平台 - 秒杀管理", description = "平台秒杀活动管理相关接口")
@RestController
@RequestMapping("/api/admin/operations/flash-sale")
@Validated
public class FlashSaleController {

    @Autowired
    private FlashSaleService flashSaleService;

    @Operation(summary = "获取秒杀活动列表", description = "获取所有秒杀活动列表，支持分页和筛选")
    @GetMapping
    public ResponseEntity<ApiResponse<Page<FlashSaleDTO>>> getFlashSales(
            @Parameter(description = "页码", example = "0") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "排序字段", example = "createdAt") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向", example = "desc") @RequestParam(defaultValue = "desc") String sortDir,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        Page<FlashSaleDTO> pageResult = flashSaleService.searchFlashSales(merchantId, keyword, status, pageable);
        return ResponseEntity.ok(ApiResponse.success(pageResult));
    }

    @Operation(summary = "获取秒杀活动详情", description = "根据活动 ID 获取详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> getFlashSale(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        FlashSaleDTO flashSale = flashSaleService.getFlashSaleById(id);
        return ResponseEntity.ok(ApiResponse.success(flashSale));
    }

    @Operation(summary = "创建秒杀活动", description = "添加新的秒杀活动")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> createFlashSale(
            @Parameter(description = "活动信息") @Valid @RequestBody FlashSaleDTO flashSaleDTO) {
        try {
            FlashSaleDTO created = flashSaleService.createFlashSale(flashSaleDTO);
            return ResponseEntity.ok(ApiResponse.success("活动创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "创建活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新秒杀活动", description = "更新秒杀活动信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> updateFlashSale(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id,
            @Parameter(description = "活动信息") @Valid @RequestBody FlashSaleDTO flashSaleDTO) {
        flashSaleDTO.setId(id);
        try {
            FlashSaleDTO updated = flashSaleService.updateFlashSale(flashSaleDTO);
            return ResponseEntity.ok(ApiResponse.success("活动更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "更新活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除秒杀活动", description = "删除指定的秒杀活动")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteFlashSale(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        try {
            flashSaleService.deleteFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("活动删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "删除活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除秒杀活动", description = "批量删除秒杀活动")
    @DeleteMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> batchDeleteFlashSales(
            @Parameter(description = "活动 ID 列表") @RequestBody List<Integer> ids) {
        try {
            flashSaleService.batchDeleteFlashSales(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "批量删除失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "开始秒杀活动", description = "开始指定的秒杀活动")
    @PutMapping("/{id}/start")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> startFlashSale(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        try {
            FlashSaleDTO flashSale = flashSaleService.startFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("活动已开始", flashSale));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "开始活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "结束秒杀活动", description = "结束指定的秒杀活动")
    @PutMapping("/{id}/end")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> endFlashSale(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        try {
            FlashSaleDTO flashSale = flashSaleService.endFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("活动已结束", flashSale));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "结束活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取秒杀订单列表", description = "获取指定秒杀活动的订单列表")
    @GetMapping("/{id}/orders")
    public ResponseEntity<ApiResponse<List<FlashOrderDTO>>> getFlashOrders(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        List<FlashOrderDTO> orders = flashSaleService.getFlashOrders(id);
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @Operation(summary = "获取秒杀统计信息", description = "获取指定秒杀活动的统计数据")
    @GetMapping("/{id}/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFlashSaleStats(
            @Parameter(description = "活动 ID", example = "1") @PathVariable Integer id) {
        Map<String, Object> stats = flashSaleService.getFlashSaleStatistics(id);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @Operation(summary = "获取进行中的秒杀活动", description = "获取所有正在进行中的秒杀活动")
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<FlashSaleDTO>>> getActiveFlashSales() {
        List<FlashSaleDTO> flashSales = flashSaleService.getActiveFlashSales();
        return ResponseEntity.ok(ApiResponse.success(flashSales));
    }
}
