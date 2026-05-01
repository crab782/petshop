package com.petshop.controller.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.risk.SensitiveWordDTO;
import com.petshop.dto.risk.SensitiveWordRequest;
import com.petshop.entity.risk.RiskSensitiveWord;
import com.petshop.service.risk.SensitiveWordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 敏感词管理 API 控制器
 * 提供敏感词的增删改查、检测、过滤等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Tag(name = "敏感词管理", description = "敏感词库管理、敏感词检测、敏感词过滤")
@RestController
@RequestMapping("/api/risk/sensitive-word")
@RequiredArgsConstructor
public class SensitiveWordController {

    private final SensitiveWordService sensitiveWordService;

    /**
     * 创建敏感词
     */
    @Operation(summary = "创建敏感词", description = "添加新的敏感词到词库")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<SensitiveWordDTO> create(
            @Validated @RequestBody SensitiveWordRequest.CreateRequest request) {
        RiskSensitiveWord sensitiveWord = sensitiveWordService.create(request);
        return ApiResponse.success(convertToDTO(sensitiveWord));
    }

    /**
     * 更新敏感词
     */
    @Operation(summary = "更新敏感词", description = "修改现有敏感词信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<SensitiveWordDTO> update(
            @Parameter(description = "敏感词 ID") @PathVariable Long id,
            @Validated @RequestBody SensitiveWordRequest.UpdateRequest request) {
        request.setId(id);
        RiskSensitiveWord sensitiveWord = sensitiveWordService.update(request);
        return ApiResponse.success(convertToDTO(sensitiveWord));
    }

    /**
     * 删除敏感词
     */
    @Operation(summary = "删除敏感词", description = "从词库中删除敏感词")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(
            @Parameter(description = "敏感词 ID") @PathVariable Long id) {
        sensitiveWordService.delete(id);
        return ApiResponse.success();
    }

    /**
     * 批量导入敏感词
     */
    @Operation(summary = "批量导入敏感词", description = "批量添加敏感词到词库")
    @PostMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchImport(
            @Validated @RequestBody SensitiveWordRequest.BatchImportRequest request) {
        sensitiveWordService.batchImport(request);
        return ApiResponse.success();
    }

    /**
     * 批量操作敏感词
     */
    @Operation(summary = "批量操作", description = "批量启用/禁用/删除敏感词")
    @PostMapping("/batch-operation")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchOperation(
            @Validated @RequestBody SensitiveWordRequest.BatchOperationRequest request) {
        sensitiveWordService.batchOperation(request);
        return ApiResponse.success();
    }

    /**
     * 根据 ID 查询敏感词
     */
    @Operation(summary = "查询敏感词详情", description = "根据 ID 获取敏感词详细信息")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<SensitiveWordDTO> getById(
            @Parameter(description = "敏感词 ID") @PathVariable Long id) {
        RiskSensitiveWord sensitiveWord = sensitiveWordService.getById(id);
        if (sensitiveWord == null) {
            return ApiResponse.error("敏感词不存在");
        }
        return ApiResponse.success(convertToDTO(sensitiveWord));
    }

    /**
     * 分页查询敏感词
     */
    @Operation(summary = "分页查询敏感词", description = "分页获取敏感词列表，支持关键字、分类、级别筛选")
    @GetMapping("/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<SensitiveWordDTO>> getPage(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页数量") @RequestParam(defaultValue = "10") Integer pageSize,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "分类") @RequestParam(required = false) String wordType,
            @Parameter(description = "敏感级别") @RequestParam(required = false) String sensitivityLevel,
            @Parameter(description = "状态") @RequestParam(required = false) Boolean enabled) {
        
        SensitiveWordRequest request = SensitiveWordRequest.builder()
                .pageNum(pageNum)
                .pageSize(pageSize)
                .keyword(keyword)
                .wordType(wordType)
                .sensitivityLevel(sensitivityLevel)
                .status(enabled != null ? (enabled ? "enabled" : "disabled") : null)
                .build();
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<RiskSensitiveWord> page = sensitiveWordService.getPage(request);
        Page<SensitiveWordDTO> dtoPage = new Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        dtoPage.setRecords(page.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList()));
        
        return ApiResponse.success(dtoPage);
    }

    /**
     * 检测文本是否包含敏感词
     */
    @Operation(summary = "检测敏感词", description = "检测文本是否包含敏感词")
    @PostMapping("/detect")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> detect(
            @Parameter(description = "待检测文本") @RequestParam String text) {
        boolean contains = sensitiveWordService.containsSensitiveWord(text);
        List<RiskSensitiveWord> detectedWords = sensitiveWordService.detectSensitiveWords(text);
        
        List<String> wordList = detectedWords.stream()
                .map(RiskSensitiveWord::getWord)
                .collect(java.util.stream.Collectors.toList());
        
        Map<String, Object> result = Map.of(
                "contains", contains,
                "detectedWords", wordList,
                "count", wordList.size()
        );
        
        return ApiResponse.success(result);
    }

    /**
     * 过滤文本中的敏感词
     */
    @Operation(summary = "过滤敏感词", description = "将文本中的敏感词替换为*")
    @PostMapping("/filter")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, String>> filter(
            @Parameter(description = "待过滤文本") @RequestParam String text) {
        String filteredText = sensitiveWordService.filterSensitiveWord(text);
        
        Map<String, String> result = Map.of(
                "original", text,
                "filtered", filteredText
        );
        
        return ApiResponse.success(result);
    }

    /**
     * 获取所有启用的敏感词
     */
    @Operation(summary = "获取启用的敏感词", description = "获取所有已启用的敏感词列表")
    @GetMapping("/enabled")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<SensitiveWordDTO>> getAllEnabled() {
        List<RiskSensitiveWord> enabledWords = sensitiveWordService.getAllEnabled();
        List<SensitiveWordDTO> dtos = enabledWords.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 获取高风险敏感词
     */
    @Operation(summary = "获取高风险敏感词", description = "获取高风险和严重级别的敏感词")
    @GetMapping("/high-risk")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<SensitiveWordDTO>> getHighRiskWords() {
        List<RiskSensitiveWord> highRiskWords = sensitiveWordService.getHighRiskWords();
        List<SensitiveWordDTO> dtos = highRiskWords.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 按分类查询敏感词
     */
    @Operation(summary = "按分类查询", description = "根据分类获取敏感词列表")
    @GetMapping("/category/{category}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<SensitiveWordDTO>> getByCategory(
            @Parameter(description = "分类") @PathVariable String category) {
        List<RiskSensitiveWord> words = sensitiveWordService.getByCategory(category);
        List<SensitiveWordDTO> dtos = words.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 按关键词搜索敏感词
     */
    @Operation(summary = "搜索敏感词", description = "根据关键词搜索敏感词")
    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<SensitiveWordDTO>> searchByKeyword(
            @Parameter(description = "关键词") @RequestParam String keyword) {
        List<RiskSensitiveWord> words = sensitiveWordService.searchByKeyword(keyword);
        List<SensitiveWordDTO> dtos = words.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        return ApiResponse.success(dtos);
    }

    /**
     * 统计各分类的敏感词数量
     */
    @Operation(summary = "按分类统计", description = "统计各分类的敏感词数量")
    @GetMapping("/stats/category")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByCategory() {
        return ApiResponse.success(sensitiveWordService.countByCategory());
    }

    /**
     * 统计各敏感级别的敏感词数量
     */
    @Operation(summary = "按级别统计", description = "统计各敏感级别的敏感词数量")
    @GetMapping("/stats/level")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByLevel() {
        return ApiResponse.success(sensitiveWordService.countByLevel());
    }

    /**
     * 统计各状态的敏感词数量
     */
    @Operation(summary = "按状态统计", description = "统计各状态的敏感词数量")
    @GetMapping("/stats/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByStatus() {
        return ApiResponse.success(sensitiveWordService.countByStatus());
    }

    /**
     * 启用/禁用敏感词
     */
    @Operation(summary = "切换状态", description = "启用或禁用敏感词")
    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> toggleStatus(
            @Parameter(description = "敏感词 ID") @PathVariable Long id,
            @Parameter(description = "是否启用") @RequestParam boolean enabled) {
        sensitiveWordService.toggleStatus(id, enabled);
        return ApiResponse.success();
    }

    /**
     * 转换为 DTO
     */
    private SensitiveWordDTO convertToDTO(RiskSensitiveWord entity) {
        if (entity == null) {
            return null;
        }
        return SensitiveWordDTO.builder()
                .id(entity.getId())
                .word(entity.getWord())
                .category(entity.getCategory())
                .level(entity.getLevel())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .updatedAt(entity.getUpdatedAt())
                .build();
    }
}
