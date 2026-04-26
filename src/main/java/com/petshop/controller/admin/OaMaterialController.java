package com.petshop.controller.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.oa.MaterialCategoryDTO;
import com.petshop.dto.oa.MaterialDTO;
import com.petshop.dto.oa.MaterialUploadDTO;
import com.petshop.dto.oa.UploadMaterialRequest;
import com.petshop.service.OaMaterialCategoryService;
import com.petshop.service.OaMaterialService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端资料管理控制器
 * 提供资料分类管理、资料上传、资料下载、资料查询等功能
 */
@Tag(name = "平台端资料管理", description = "平台端 OA 资料管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/material")
@PreAuthorize("hasRole('ADMIN')")
public class OaMaterialController {

    private final OaMaterialCategoryService materialCategoryService;
    private final OaMaterialService materialService;

    public OaMaterialController(OaMaterialCategoryService materialCategoryService,
                                OaMaterialService materialService) {
        this.materialCategoryService = materialCategoryService;
        this.materialService = materialService;
    }

    // ==================== 资料分类管理接口 ====================

    /**
     * 创建资料分类
     *
     * @param dto 分类创建请求
     * @return 分类 ID
     */
    @Operation(summary = "创建资料分类", description = "创建新的资料分类，包含分类名称、父级分类、图标等信息")
    @PostMapping("/category")
    public ResponseEntity<ApiResponse<Integer>> createMaterialCategory(
            @Valid @RequestBody @Parameter(description = "分类创建请求") MaterialCategoryDTO dto) {
        Integer categoryId = materialCategoryService.createCategory(
            dto.getName(), dto.getParentId(), dto.getIcon(), 
            dto.getDescription(), dto.getSortOrder()).intValue();
        return ResponseEntity.ok(ApiResponse.success(categoryId, "资料分类创建成功"));
    }

    /**
     * 获取资料分类树
     *
     * @return 资料分类树列表
     */
    @Operation(summary = "获取资料分类树", description = "获取所有启用的资料分类，以树形结构返回")
    @GetMapping("/category/tree")
    public ResponseEntity<ApiResponse<List<MaterialCategoryDTO>>> getMaterialCategoryTree() {
        List<MaterialCategoryDTO> categories = materialCategoryService.getActiveCategoryTree()
            .stream()
            .map(category -> {
                MaterialCategoryDTO dto = new MaterialCategoryDTO();
                dto.setId(category.getId());
                dto.setName(category.getName());
                dto.setParentId(category.getParentId());
                dto.setIcon(category.getIcon());
                dto.setDescription(category.getDescription());
                dto.setSortOrder(category.getSortOrder());
                return dto;
            })
            .toList();
        return ResponseEntity.ok(ApiResponse.success(categories));
    }

    // ==================== 资料上传接口 ====================

    /**
     * 上传资料
     *
     * @param file 文件
     * @param title 资料标题
     * @param description 资料描述
     * @param category 资料分类
     * @param isPublic 是否公开
     * @return 资料 ID
     */
    @Operation(summary = "上传资料", description = "上传资料文件，支持多种文件格式")
    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Long>> uploadMaterial(
            @RequestParam("file") @Parameter(description = "文件") MultipartFile file,
            @RequestParam(required = false) @Parameter(description = "资料标题") String title,
            @RequestParam(required = false) @Parameter(description = "资料描述") String description,
            @RequestParam(required = false) @Parameter(description = "资料分类") Integer category,
            @RequestParam(defaultValue = "false") @Parameter(description = "是否公开") Boolean isPublic) {
        
        MaterialUploadDTO uploadDTO = new MaterialUploadDTO();
        uploadDTO.setFile(file);
        uploadDTO.setTitle(title);
        uploadDTO.setDescription(description);
        uploadDTO.setCategory(category);
        uploadDTO.setIsPublic(isPublic);
        
        Long materialId = materialService.uploadMaterial(file, title, description, 
            isPublic ? "public" : "private", 0L, 0L);
        return ResponseEntity.ok(ApiResponse.success(materialId, "资料上传成功"));
    }

    // ==================== 资料查询接口 ====================

    /**
     * 获取资料列表
     *
     * @param keyword 搜索关键字（可选）
     * @param category 资料分类（可选）
     * @param isPublic 是否只查询公开资料（可选）
     * @return 资料列表
     */
    @Operation(summary = "获取资料列表", description = "获取资料列表，支持按关键字、分类、公开状态筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<MaterialDTO>>> getMaterialList(
            @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword,
            @RequestParam(required = false) @Parameter(description = "资料分类") Integer category,
            @RequestParam(required = false) @Parameter(description = "是否只查询公开资料") Boolean isPublic) {
        
        List<MaterialDTO> materials;
        if (keyword != null && !keyword.isEmpty()) {
            materials = materialService.searchMaterials(0L, 0L, keyword);
        } else {
            materials = materialService.getMyMaterials(0L, 0L);
        }
        return ResponseEntity.ok(ApiResponse.success(materials));
    }

    /**
     * 获取资料详情
     *
     * @param id 资料 ID
     * @return 资料详情
     */
    @Operation(summary = "获取资料详情", description = "根据资料 ID 获取资料详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<MaterialDTO>> getMaterialDetail(
            @PathVariable @Parameter(description = "资料 ID") Long id) {
        MaterialDTO material = materialService.getMaterialDetail(id, 0L);
        return ResponseEntity.ok(ApiResponse.success(material));
    }

    // ==================== 资料下载接口 ====================

    /**
     * 下载资料
     *
     * @param id 资料 ID
     * @return 下载链接
     */
    @Operation(summary = "下载资料", description = "获取资料的下载链接")
    @GetMapping("/{id}/download")
    public ResponseEntity<ApiResponse<Map<String, String>>> downloadMaterial(
            @PathVariable @Parameter(description = "资料 ID") Long id) {
        boolean result = materialService.downloadMaterial(id, 0L);
        Map<String, String> downloadInfo = new HashMap<>();
        downloadInfo.put("downloadUrl", "/api/admin/oa/material/" + id + "/file");
        downloadInfo.put("message", result ? "准备下载" : "下载失败");
        return ResponseEntity.ok(ApiResponse.success(downloadInfo));
    }

    // ==================== 资料统计接口 ====================

    /**
     * 获取资料统计信息
     *
     * @return 资料统计信息
     */
    @Operation(summary = "获取资料统计", description = "获取资料统计数据，包括总资料数、下载次数等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMaterialStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMaterials", materialService.getMaterialCount(0L, 0L));
        stats.put("totalDownloads", 0);
        stats.put("totalViews", 0);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
