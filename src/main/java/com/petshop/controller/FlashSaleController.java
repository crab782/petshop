package com.petshop.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.FlashSaleCreateRequest;
import com.petshop.dto.FlashSaleParticipateRequest;
import com.petshop.entity.FlashSale;
import com.petshop.service.FlashSaleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@Tag(name = "闪购活动管理", description = "闪购活动相关接口")
@RestController
@RequestMapping("/api/v1/flash-sales")
@Validated
public class FlashSaleController {

    @Autowired
    private FlashSaleService flashSaleService;

    @Operation(summary = "创建闪购活动", description = "创建新的闪购活动")
    @PostMapping
    public ResponseEntity<ApiResponse<FlashSale>> createFlashSale(
            @Parameter(description = "活动信息") @Valid @RequestBody FlashSaleCreateRequest request) {
        FlashSale flashSale = flashSaleService.createFlashSale(request);
        return ResponseEntity.ok(ApiResponse.success("闪购活动创建成功", flashSale));
    }

    @Operation(summary = "参与闪购", description = "用户参与闪购活动")
    @PostMapping("/{id}/participate")
    public ResponseEntity<ApiResponse<FlashSale>> participateFlashSale(
            @Parameter(description = "活动ID", example = "1") @PathVariable Long id,
            @Parameter(description = "参与请求") @Valid @RequestBody FlashSaleParticipateRequest request) {
        FlashSale flashSale = flashSaleService.participateFlashSale(id, request);
        return ResponseEntity.ok(ApiResponse.success("参与闪购成功", flashSale));
    }

    @Operation(summary = "获取闪购统计", description = "获取指定闪购活动的统计数据")
    @GetMapping("/{id}/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getFlashSaleStatistics(
            @Parameter(description = "活动ID", example = "1") @PathVariable Long id) {
        Map<String, Object> statistics = flashSaleService.getFlashSaleStatistics(id);
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @Operation(summary = "获取进行中的闪购", description = "获取所有正在进行中的闪购活动列表")
    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<FlashSale>>> getActiveFlashSales() {
        List<FlashSale> flashSales = flashSaleService.getActiveFlashSales();
        return ResponseEntity.ok(ApiResponse.success(flashSales));
    }
}
