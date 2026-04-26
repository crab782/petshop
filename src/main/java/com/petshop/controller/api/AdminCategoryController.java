package com.petshop.controller.api;

import com.petshop.dto.*;
import com.petshop.entity.Category;
import com.petshop.service.AdminCategoryService;
import org.springframework.beans.BeanUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/categories")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCategoryController {
    
    private final AdminCategoryService adminCategoryService;
    
    public AdminCategoryController(AdminCategoryService adminCategoryService) {
        this.adminCategoryService = adminCategoryService;
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryDTO>>> getAllCategories(
            @RequestParam(required = false) Boolean enabled,
            @RequestParam(required = false) Integer level,
            @RequestParam(required = false) Integer parentId) {
        List<Category> categories = adminCategoryService.getAllCategories(enabled, level, parentId);
        List<CategoryDTO> categoryDTOs = convertToDTOs(categories);
        return ResponseEntity.ok(ApiResponse.success(categoryDTOs));
    }
    
    @GetMapping("/tree")
    public ResponseEntity<ApiResponse<List<CategoryDTO>>> getCategoryTree(
            @RequestParam(required = false) Boolean enabled) {
        List<CategoryDTO> tree = adminCategoryService.getCategoryTree(enabled);
        return ResponseEntity.ok(ApiResponse.success(tree));
    }
    
    @PostMapping
    public ResponseEntity<ApiResponse<CategoryDTO>> createCategory(
            @Validated @RequestBody CategoryCreateRequest request) {
        Category category = new Category();
        BeanUtils.copyProperties(request, category);
        Category createdCategory = adminCategoryService.createCategory(category);
        CategoryDTO dto = convertToDTO(createdCategory);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("分类创建成功", dto));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CategoryDTO>> updateCategory(
            @PathVariable Integer id,
            @Validated @RequestBody CategoryUpdateRequest request) {
        Category existingCategory = adminCategoryService.findById(id);
        if (existingCategory == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "分类不存在"));
        }
        
        if (request.getName() != null) {
            existingCategory.setName(request.getName());
        }
        if (request.getCode() != null) {
            existingCategory.setCode(request.getCode());
        }
        if (request.getParentId() != null) {
            existingCategory.setParentId(request.getParentId());
        }
        if (request.getLevel() != null) {
            existingCategory.setLevel(request.getLevel());
        }
        if (request.getIcon() != null) {
            existingCategory.setIcon(request.getIcon());
        }
        if (request.getDescription() != null) {
            existingCategory.setDescription(request.getDescription());
        }
        if (request.getSortOrder() != null) {
            existingCategory.setSortOrder(request.getSortOrder());
        }
        if (request.getSpecialRules() != null) {
            existingCategory.setSpecialRules(request.getSpecialRules());
        }
        if (request.getMetadata() != null) {
            existingCategory.setMetadata(request.getMetadata());
        }
        
        Category updatedCategory = adminCategoryService.updateCategory(id, existingCategory);
        CategoryDTO dto = convertToDTO(updatedCategory);
        return ResponseEntity.ok(ApiResponse.success("分类更新成功", dto));
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Integer id) {
        try {
            adminCategoryService.deleteCategory(id);
            return ResponseEntity.ok(ApiResponse.success("分类删除成功", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }
    
    @PutMapping("/batch/sort")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchUpdateSort(
            @RequestBody List<Map<String, Object>> items) {
        int updatedCount = 0;
        for (Map<String, Object> item : items) {
            Integer id = (Integer) item.get("id");
            Integer sortOrder = (Integer) item.get("sortOrder");
            if (id != null && sortOrder != null) {
                adminCategoryService.updateSortOrder(id, sortOrder);
                updatedCount++;
            }
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("updatedCount", updatedCount);
        result.put("totalCount", items.size());
        
        return ResponseEntity.ok(ApiResponse.success("批量更新排序成功", result));
    }
    
    @PutMapping("/{id}/toggle")
    public ResponseEntity<ApiResponse<CategoryDTO>> toggleCategory(@PathVariable Integer id) {
        try {
            CategoryDTO dto = adminCategoryService.toggleCategory(id);
            return ResponseEntity.ok(ApiResponse.success("分类状态更新成功", dto));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        }
    }
    
    @PutMapping("/{id}/rules")
    public ResponseEntity<ApiResponse<CategoryDTO>> updateSpecialRules(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        String rules = request.get("specialRules");
        if (rules == null) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "特殊规则不能为空"));
        }
        
        CategoryDTO dto = adminCategoryService.updateSpecialRules(id, rules);
        return ResponseEntity.ok(ApiResponse.success("特殊规则更新成功", dto));
    }
    
    private List<CategoryDTO> convertToDTOs(List<Category> categories) {
        List<CategoryDTO> dtos = new ArrayList<>();
        for (Category category : categories) {
            dtos.add(convertToDTO(category));
        }
        return dtos;
    }
    
    private CategoryDTO convertToDTO(Category category) {
        CategoryDTO dto = new CategoryDTO();
        BeanUtils.copyProperties(category, dto);
        return dto;
    }
}
