package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.ServiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/mobile/service")
@Tag(name = "移动端-服务管理", description = "移动端服务相关接口")
public class MobileServiceController {

    @Autowired
    private ServiceService serviceService;

    @Operation(summary = "获取服务列表", description = "分页获取服务列表")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<PageResponse<PetServiceDTO>>> getServiceList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize);
            Page<PetServiceDTO> servicePage = serviceService.getServiceList(pageable, categoryId, keyword);
            
            PageResponse<PetServiceDTO> response = new PageResponse<>();
            response.setList(servicePage.getContent());
            response.setTotal(servicePage.getTotalElements());
            response.setPage(page);
            response.setPageSize(pageSize);
            response.setTotalPages(servicePage.getTotalPages());
            
            return ResponseEntity.ok(ApiResponse.success("获取成功", response));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取服务列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取服务详情", description = "根据ID获取服务详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PetServiceDTO>> getServiceDetail(@PathVariable Long id) {
        try {
            PetServiceDTO service = serviceService.getServiceById(id);
            return ResponseEntity.ok(ApiResponse.success("获取成功", service));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取服务详情失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取服务分类", description = "获取所有服务分类")
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<CategoryDTO>>> getCategories() {
        try {
            List<CategoryDTO> categories = serviceService.getServiceCategories();
            return ResponseEntity.ok(ApiResponse.success("获取成功", categories));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取服务分类失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取推荐服务", description = "获取推荐服务列表")
    @GetMapping("/recommend")
    public ResponseEntity<ApiResponse<List<PetServiceDTO>>> getRecommendServices() {
        try {
            List<PetServiceDTO> services = serviceService.getRecommendServices();
            return ResponseEntity.ok(ApiResponse.success("获取成功", services));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取推荐服务失败: " + e.getMessage()));
        }
    }
}
