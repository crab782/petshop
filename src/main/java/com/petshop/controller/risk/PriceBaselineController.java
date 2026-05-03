package com.petshop.controller.risk;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.risk.PriceBaselineDTO;
import com.petshop.dto.risk.PriceBaselineRequest;
import com.petshop.entity.risk.RiskPriceBaseline;
import com.petshop.service.risk.PriceBaselineService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 价格基准库管理 API 控制器
 * 提供价格基准的 CRUD、批量导入、价格检测等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Tag(name = "价格基准库管理", description = "价格基准库管理、价格检测")
@RestController
@RequestMapping("/api/risk/price-baseline")
@RequiredArgsConstructor
public class PriceBaselineController {

    private final PriceBaselineService priceBaselineService;

    /**
     * 创建价格基准
     */
    @Operation(summary = "创建价格基准", description = "添加新的价格基准到基准库")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PriceBaselineDTO> create(
            @Validated @RequestBody PriceBaselineRequest.CreateRequest request) {
        RiskPriceBaseline baseline = priceBaselineService.create(request);
        return ApiResponse.success(convertToDTO(baseline));
    }

    /**
     * 更新价格基准
     */
    @Operation(summary = "更新价格基准", description = "修改现有价格基准信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PriceBaselineDTO> update(
            @Parameter(description = "价格基准 ID") @PathVariable Long id,
            @Validated @RequestBody PriceBaselineRequest.UpdateRequest request) {
        request.setId(id);
        RiskPriceBaseline baseline = priceBaselineService.update(request);
        return ApiResponse.success(convertToDTO(baseline));
    }

    /**
     * 删除价格基准
     */
    @Operation(summary = "删除价格基准", description = "从基准库中删除价格基准")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(
            @Parameter(description = "价格基准 ID") @PathVariable Long id) {
        priceBaselineService.delete(id);
        return ApiResponse.success();
    }

    /**
     * 批量导入价格基准
     */
    @Operation(summary = "批量导入价格基准", description = "批量添加价格基准到基准库")
    @PostMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchImport(
            @Validated @RequestBody PriceBaselineRequest.BatchImportRequest request) {
        priceBaselineService.batchImport(request);
        return ApiResponse.success();
    }

    /**
     * 批量操作价格基准
     */
    @Operation(summary = "批量操作", description = "批量启用/禁用/删除价格基准")
    @PostMapping("/batch-operation")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchOperation(
            @Validated @RequestBody PriceBaselineRequest.BatchOperationRequest request) {
        priceBaselineService.batchOperation(request);
        return ApiResponse.success();
    }

    /**
     * 根据 ID 查询价格基准
     */
    @Operation(summary = "查询价格基准详情", description = "根据 ID 获取价格基准详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PriceBaselineDTO> getById(
            @Parameter(description = "价格基准 ID") @PathVariable Long id) {
        RiskPriceBaseline baseline = priceBaselineService.getById(id);
        if (baseline == null) {
            return ApiResponse.error("价格基准不存在");
        }
        return ApiResponse.success(convertToDTO(baseline));
    }

    /**
     * 分页查询价格基准
     */
    @Operation(summary = "分页查询价格基准", description = "分页获取价格基准列表，支持关键字、分类、类型筛选")
    @GetMapping("/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<PriceBaselineDTO>> getPage(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "商品类型") @RequestParam(required = false) String productType,
            @Parameter(description = "分类 ID") @RequestParam(required = false) Integer categoryId,
            @Parameter(description = "基准类型") @RequestParam(required = false) String baselineType,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "状态") @RequestParam(required = false) String status) {
        
        PriceBaselineRequest request = PriceBaselineRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .productType(productType)
                .categoryId(categoryId)
                .baselineType(baselineType)
                .keyword(keyword)
                .status(status)
                .build();
        
        IPage<PriceBaselineDTO> dtoPage = priceBaselineService.getPage(request).convert(this::convertToDTO);
        
        return ApiResponse.success((Page<PriceBaselineDTO>) dtoPage);
    }

    /**
     * 根据商品类型查询基准价格
     */
    @Operation(summary = "按商品类型查询", description = "根据商品类型和基准类型获取价格基准")
    @GetMapping("/product-type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PriceBaselineDTO> getByProductType(
            @Parameter(description = "商品类型", required = true) @RequestParam String productType,
            @Parameter(description = "基准类型", example = "average") @RequestParam(defaultValue = "average") String baselineType) {
        RiskPriceBaseline baseline = priceBaselineService.getByProductType(productType, baselineType);
        if (baseline == null) {
            return ApiResponse.error("价格基准不存在");
        }
        return ApiResponse.success(convertToDTO(baseline));
    }

    /**
     * 获取所有启用的价格基准
     */
    @Operation(summary = "获取启用的价格基准", description = "获取所有已启用的价格基准列表")
    @GetMapping("/enabled")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceBaselineDTO>> getAllEnabled() {
        List<RiskPriceBaseline> baselines = priceBaselineService.getAllEnabled();
        List<PriceBaselineDTO> dtos = baselines.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 按商品类型查询价格基准
     */
    @Operation(summary = "按商品类型查询列表", description = "根据商品类型获取价格基准列表")
    @GetMapping("/product-type/{productType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceBaselineDTO>> getByProductType(
            @Parameter(description = "商品类型") @PathVariable String productType) {
        List<RiskPriceBaseline> baselines = priceBaselineService.getByProductType(productType);
        List<PriceBaselineDTO> dtos = baselines.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 按关键词搜索价格基准
     */
    @Operation(summary = "搜索价格基准", description = "根据关键词搜索价格基准")
    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<PriceBaselineDTO>> searchByKeyword(
            @Parameter(description = "关键词") @RequestParam String keyword) {
        List<RiskPriceBaseline> baselines = priceBaselineService.searchByKeyword(keyword);
        List<PriceBaselineDTO> dtos = baselines.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 统计各商品类型的价格基准数量
     */
    @Operation(summary = "按商品类型统计", description = "统计各商品类型的价格基准数量")
    @GetMapping("/stats/product-type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByProductType() {
        return ApiResponse.success(priceBaselineService.countByProductType());
    }

    /**
     * 统计各状态的价格基准数量
     */
    @Operation(summary = "按状态统计", description = "统计各状态的价格基准数量")
    @GetMapping("/stats/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByStatus() {
        return ApiResponse.success(priceBaselineService.countByStatus());
    }

    /**
     * 统计各基准类型的数量
     */
    @Operation(summary = "按基准类型统计", description = "统计各基准类型的数量")
    @GetMapping("/stats/baseline-type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByBaselineType() {
        return ApiResponse.success(priceBaselineService.countByBaselineType());
    }

    /**
     * 按数据来源统计
     */
    @Operation(summary = "按数据来源统计", description = "统计各数据来源的数量")
    @GetMapping("/stats/data-source")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByDataSource() {
        return ApiResponse.success(priceBaselineService.countByDataSource());
    }

    /**
     * 获取价格范围
     */
    @Operation(summary = "获取价格范围", description = "获取指定商品类型的价格范围信息")
    @GetMapping("/price-range")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getPriceRange(
            @Parameter(description = "商品类型") @RequestParam String productType) {
        return ApiResponse.success(priceBaselineService.getPriceRange(productType));
    }

    /**
     * 检测价格是否异常
     */
    @Operation(summary = "检测价格异常", description = "检测指定价格是否异常")
    @PostMapping("/check")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> checkPriceAbnormal(
            @Parameter(description = "商品类型") @RequestParam String productType,
            @Parameter(description = "价格") @RequestParam BigDecimal price) {
        return ApiResponse.success(priceBaselineService.checkPriceAbnormal(productType, price));
    }

    /**
     * 获取基准价格
     */
    @Operation(summary = "获取基准价格", description = "获取指定商品类型的基准价格")
    @GetMapping("/baseline-price")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BigDecimal> getBaselinePrice(
            @Parameter(description = "商品类型") @RequestParam String productType) {
        BigDecimal baselinePrice = priceBaselineService.getBaselinePrice(productType);
        if (baselinePrice == null) {
            return ApiResponse.error("价格基准不存在");
        }
        return ApiResponse.success(baselinePrice);
    }

    /**
     * 启用/禁用价格基准
     */
    @Operation(summary = "切换状态", description = "启用或禁用价格基准")
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> toggleStatus(
            @Parameter(description = "价格基准 ID") @PathVariable Long id,
            @Parameter(description = "是否启用") @RequestParam boolean enabled) {
        priceBaselineService.toggleStatus(id, enabled);
        return ApiResponse.success();
    }

    /**
     * 转换为 DTO
     */
    private PriceBaselineDTO convertToDTO(RiskPriceBaseline entity) {
        if (entity == null) {
            return null;
        }
        return PriceBaselineDTO.builder()
                .id(entity.getId())
                .productType(entity.getProductType())
                .categoryId(entity.getCategoryId())
                .productName(entity.getProductName())
                .baselineType(entity.getBaselineType())
                .baselinePrice(entity.getBaselinePrice())
                .minPrice(entity.getMinPrice())
                .maxPrice(entity.getMaxPrice())
                .sampleSize(entity.getSampleSize())
                .dataSource(entity.getDataSource())
                .updateFrequency(entity.getUpdateFrequency())
                .lastUpdatedAt(entity.getLastUpdatedAt())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
