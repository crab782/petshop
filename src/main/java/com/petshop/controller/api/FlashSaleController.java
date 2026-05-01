package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.FlashOrderDTO;
import com.petshop.dto.FlashSaleDTO;
import com.petshop.dto.PageResponse;
import com.petshop.service.FlashSaleService;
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
@RequestMapping("/api/admin/flash-sales")
@Tag(name = "秒杀活动管理 API", description = "面向平台管理员的秒杀活动管理接口")
public class FlashSaleController {

    @Autowired
    private FlashSaleService flashSaleService;

    @Operation(summary = "获取秒杀活动分页列表", description = "获取所有秒杀活动的分页列表，支持分页和排序")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<FlashSaleDTO>>> getFlashSales(
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<FlashSaleDTO> flashSalePage = flashSaleService.getFlashSales(pageable);
            
            PageResponse<FlashSaleDTO> response = PageResponse.<FlashSaleDTO>builder()
                    .data(flashSalePage.getContent())
                    .total(flashSalePage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(flashSalePage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀活动列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "搜索秒杀活动", description = "根据商家 ID、关键字和状态搜索秒杀活动")
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<FlashSaleDTO>>> searchFlashSales(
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
            
            Page<FlashSaleDTO> flashSalePage = flashSaleService.searchFlashSales(merchantId, keyword, status, pageable);
            
            PageResponse<FlashSaleDTO> response = PageResponse.<FlashSaleDTO>builder()
                    .data(flashSalePage.getContent())
                    .total(flashSalePage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(flashSalePage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取秒杀活动详情", description = "根据 ID 获取秒杀活动的详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> getFlashSaleById(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id) {
        try {
            FlashSaleDTO flashSale = flashSaleService.getFlashSaleById(id);
            if (flashSale == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "秒杀活动不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(flashSale));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀活动详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "创建秒杀活动", description = "创建新的秒杀活动")
    @PostMapping
    public ResponseEntity<ApiResponse<FlashSaleDTO>> createFlashSale(
            @Parameter(description = "秒杀活动信息", required = true) @RequestBody FlashSaleDTO flashSaleDTO) {
        try {
            FlashSaleDTO created = flashSaleService.createFlashSale(flashSaleDTO);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("创建成功", created));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "更新秒杀活动", description = "根据 ID 更新秒杀活动信息")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> updateFlashSale(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "秒杀活动信息", required = true) @RequestBody FlashSaleDTO flashSaleDTO) {
        try {
            flashSaleDTO.setId(id);
            FlashSaleDTO updated = flashSaleService.updateFlashSale(flashSaleDTO);
            return ResponseEntity.ok(ApiResponse.success("更新成功", updated));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "删除秒杀活动", description = "根据 ID 删除秒杀活动")
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteFlashSale(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id) {
        try {
            flashSaleService.deleteFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "批量删除秒杀活动", description = "批量删除多个秒杀活动")
    @DeleteMapping("/batch")
    public ResponseEntity<ApiResponse<Void>> batchDeleteFlashSales(
            @Parameter(description = "秒杀活动 ID 列表", required = true) @RequestBody List<Integer> ids) {
        try {
            flashSaleService.batchDeleteFlashSales(ids);
            return ResponseEntity.ok(ApiResponse.success("批量删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "开始秒杀活动", description = "开始指定的秒杀活动")
    @PutMapping("/{id}/start")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> startFlashSale(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id) {
        try {
            FlashSaleDTO flashSale = flashSaleService.startFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("活动已启动", flashSale));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "启动秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "结束秒杀活动", description = "结束指定的秒杀活动")
    @PutMapping("/{id}/end")
    public ResponseEntity<ApiResponse<FlashSaleDTO>> endFlashSale(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id) {
        try {
            FlashSaleDTO flashSale = flashSaleService.endFlashSale(id);
            return ResponseEntity.ok(ApiResponse.success("活动已结束", flashSale));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "结束秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取进行中的秒杀活动", description = "获取所有正在进行中的秒杀活动列表")
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<FlashSaleDTO>>> getActiveFlashSales() {
        try {
            List<FlashSaleDTO> activeSales = flashSaleService.getActiveFlashSaleDTOs();
            return ResponseEntity.ok(ApiResponse.success(activeSales));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取进行中秒杀活动失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "用户下单秒杀商品", description = "用户参与秒杀活动并下单")
    @PostMapping("/{id}/order")
    public ResponseEntity<ApiResponse<FlashOrderDTO>> placeFlashOrder(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id,
            @Parameter(description = "用户 ID", required = true) @RequestParam Integer userId,
            @Parameter(description = "购买数量", required = false, example = "1") @RequestParam(defaultValue = "1") Integer quantity) {
        try {
            FlashOrderDTO flashOrder = flashSaleService.placeFlashOrder(id, userId, quantity);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("秒杀下单成功", flashOrder));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "秒杀下单失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取秒杀订单列表", description = "获取指定秒杀活动的所有订单")
    @GetMapping("/{id}/orders")
    public ResponseEntity<ApiResponse<List<FlashOrderDTO>>> getFlashOrders(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id) {
        try {
            List<FlashOrderDTO> orders = flashSaleService.getFlashOrders(id);
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀订单列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取秒杀活动统计信息", description = "获取指定秒杀活动的统计数据")
    @GetMapping("/{id}/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFlashSaleStatistics(
            @Parameter(description = "秒杀活动 ID", required = true) @PathVariable Integer id) {
        try {
            Map<String, Object> stats = flashSaleService.getFlashSaleStatistics(id);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀活动统计信息失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取用户秒杀历史", description = "获取指定用户的秒杀订单历史记录")
    @GetMapping("/user/{userId}/history")
    public ResponseEntity<ApiResponse<PageResponse<FlashOrderDTO>>> getFlashOrderHistory(
            @Parameter(description = "用户 ID", required = true) @PathVariable Integer userId,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "排序字段") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder) {
        try {
            Sort sort = "asc".equalsIgnoreCase(sortOrder) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
            Pageable pageable = PageRequest.of(page, pageSize, sort);
            
            Page<FlashOrderDTO> orderPage = flashSaleService.getFlashOrderHistory(userId, pageable);
            
            PageResponse<FlashOrderDTO> response = PageResponse.<FlashOrderDTO>builder()
                    .data(orderPage.getContent())
                    .total(orderPage.getTotalElements())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages(orderPage.getTotalPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取秒杀历史失败：" + e.getMessage()));
        }
    }
}
