package com.petshop.controller.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.risk.ImageBlacklistDTO;
import com.petshop.dto.risk.ImageBlacklistRequest;
import com.petshop.entity.risk.RiskImageBlacklist;
import com.petshop.service.risk.ImageBlacklistService;
import com.petshop.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.validation.annotation.Validated;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 图片审核黑名单管理 API 控制器
 * 提供图片审核黑名单的管理、检查等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Tag(name = "图片审核黑名单管理", description = "图片审核黑名单记录管理、黑名单检查")
@RestController
@RequestMapping("/api/risk/image-blacklist")
@RequiredArgsConstructor
public class ImageBlacklistController {

    private final ImageBlacklistService blacklistService;

    /**
     * 创建黑名单记录
     */
    @Operation(summary = "创建黑名单记录", description = "添加新的图片审核黑名单记录")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageBlacklistDTO> create(
            @Validated @RequestBody ImageBlacklistRequest.CreateRequest request) {
        RiskImageBlacklist blacklist = blacklistService.create(request);
        return ApiResponse.success(convertToDTO(blacklist));
    }

    /**
     * 更新黑名单记录
     */
    @Operation(summary = "更新黑名单记录", description = "修改现有黑名单记录信息")
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageBlacklistDTO> update(
            @Parameter(description = "黑名单记录 ID") @PathVariable Long id,
            @Validated @RequestBody ImageBlacklistRequest.UpdateRequest request) {
        request.setId(id);
        RiskImageBlacklist blacklist = blacklistService.update(request);
        return ApiResponse.success(convertToDTO(blacklist));
    }

    /**
     * 删除黑名单记录
     */
    @Operation(summary = "删除黑名单记录", description = "从记录中删除黑名单记录")
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(
            @Parameter(description = "黑名单记录 ID") @PathVariable Long id) {
        blacklistService.delete(id);
        return ApiResponse.success();
    }

    /**
     * 批量操作黑名单记录
     */
    @Operation(summary = "批量操作", description = "批量激活、过期、移除或删除黑名单记录")
    @PostMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> batchOperation(
            @Validated @RequestBody ImageBlacklistRequest.BatchOperationRequest request) {
        blacklistService.batchOperation(request);
        return ApiResponse.success();
    }

    /**
     * 根据 ID 查询黑名单记录
     */
    @Operation(summary = "查询黑名单记录", description = "根据 ID 查询黑名单记录详情")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ImageBlacklistDTO> getById(
            @Parameter(description = "黑名单记录 ID") @PathVariable Long id) {
        RiskImageBlacklist blacklist = blacklistService.getById(id);
        return ApiResponse.success(convertToDTO(blacklist));
    }

    /**
     * 分页查询黑名单记录
     */
    @Operation(summary = "分页查询", description = "分页查询黑名单记录列表")
    @GetMapping("/page")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<ImageBlacklistDTO>> getPage(ImageBlacklistRequest request) {
        Page<RiskImageBlacklist> page = blacklistService.getPage(request);
        Page<ImageBlacklistDTO> dtoPage = new Page<>(page.getCurrent(), page.getSize(), page.getTotal());
        dtoPage.setRecords(page.getRecords().stream().map(this::convertToDTO).collect(Collectors.toList()));
        return ApiResponse.success(dtoPage);
    }

    /**
     * 查询所有黑名单记录
     */
    @Operation(summary = "查询全部", description = "查询所有黑名单记录")
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageBlacklistDTO>> getAll() {
        List<RiskImageBlacklist> list = blacklistService.getAll();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 按黑名单类型查询
     */
    @Operation(summary = "按黑名单类型查询", description = "查询指定黑名单类型的记录")
    @GetMapping("/type/{blacklistType}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageBlacklistDTO>> getByBlacklistType(
            @Parameter(description = "黑名单类型") @PathVariable String blacklistType) {
        List<RiskImageBlacklist> list = blacklistService.getByBlacklistType(blacklistType);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 按状态查询
     */
    @Operation(summary = "按状态查询", description = "查询指定状态的黑名单记录")
    @GetMapping("/status/{status}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageBlacklistDTO>> getByStatus(
            @Parameter(description = "状态") @PathVariable String status) {
        List<RiskImageBlacklist> list = blacklistService.getByStatus(status);
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 查询活跃的黑名单
     */
    @Operation(summary = "查询活跃黑名单", description = "查询所有活跃的黑名单记录")
    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<ImageBlacklistDTO>> getActive() {
        List<RiskImageBlacklist> list = blacklistService.getActive();
        return ApiResponse.success(list.stream().map(this::convertToDTO).collect(Collectors.toList()));
    }

    /**
     * 检查图片是否在黑名单中
     */
    @Operation(summary = "检查黑名单", description = "检查图片是否在黑名单中")
    @GetMapping("/check")
    public ApiResponse<Map<String, Boolean>> isInBlacklist(
            @Parameter(description = "图片哈希") @RequestParam String imageHash) {
        boolean inBlacklist = blacklistService.isInBlacklist(imageHash);
        Map<String, Boolean> result = Map.of("inBlacklist", inBlacklist);
        return ApiResponse.success(result);
    }

    /**
     * 统计各黑名单类型的数量
     */
    @Operation(summary = "按黑名单类型统计", description = "统计各黑名单类型的数量")
    @GetMapping("/stats/blacklist-type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByBlacklistType() {
        return ApiResponse.success(blacklistService.countByBlacklistType());
    }

    /**
     * 统计各状态的黑名单数量
     */
    @Operation(summary = "按状态统计", description = "统计各状态的黑名单数量")
    @GetMapping("/stats/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByStatus() {
        return ApiResponse.success(blacklistService.countByStatus());
    }

    /**
     * 统计各实体类型的数量
     */
    @Operation(summary = "按实体类型统计", description = "统计各实体类型的数量")
    @GetMapping("/stats/entity-type")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<Map<String, Object>>> countByEntityType() {
        return ApiResponse.success(blacklistService.countByEntityType());
    }

    /**
     * 统计活跃的黑名单数量
     */
    @Operation(summary = "统计活跃黑名单", description = "统计活跃的黑名单数量")
    @GetMapping("/stats/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Long> countActive() {
        return ApiResponse.success(blacklistService.countActive());
    }

    /**
     * 统计总数
     */
    @Operation(summary = "统计总数", description = "统计黑名单记录总数")
    @GetMapping("/stats/total")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Long> countTotal() {
        return ApiResponse.success(blacklistService.countTotal());
    }

    /**
     * 统计概览
     */
    @Operation(summary = "统计概览", description = "获取黑名单统计概览")
    @GetMapping("/stats/overview")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getOverview() {
        Map<String, Object> overview = new HashMap<>();
        overview.put("total", blacklistService.countTotal());
        overview.put("active", blacklistService.countActive());
        overview.put("byBlacklistType", blacklistService.countByBlacklistType());
        overview.put("byStatus", blacklistService.countByStatus());
        overview.put("byEntityType", blacklistService.countByEntityType());
        return ApiResponse.success(overview);
    }

    /**
     * 将实体转换为 DTO
     */
    private ImageBlacklistDTO convertToDTO(RiskImageBlacklist blacklist) {
        if (blacklist == null) {
            return null;
        }
        
        return ImageBlacklistDTO.builder()
                .id(blacklist.getId())
                .imageHash(blacklist.getImageHash())
                .imageUrl(blacklist.getImageUrl())
                .blacklistType(blacklist.getBlacklistType())
                .reason(blacklist.getReason())
                .entityType(blacklist.getEntityType())
                .entityId(blacklist.getEntityId())
                .operatorId(blacklist.getOperatorId())
                .expiresAt(blacklist.getExpiresAt())
                .status(blacklist.getStatus())
                .createdAt(blacklist.getCreatedAt())
                .updatedAt(blacklist.getUpdatedAt())
                .build();
    }
}
