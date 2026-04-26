package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.PageResponse;
import com.petshop.entity.PetService;
import com.petshop.entity.ServiceCategory;
import com.petshop.service.PetServiceService;
import com.petshop.service.ServiceCategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Arrays;

@RestController
@RequestMapping("/api/services")
@Tag(name = "公共服务 API", description = "面向公众用户的服务查询接口，支持多种筛选和搜索条件")
public class ServiceController {

    @Autowired
    private PetServiceService serviceService;
    
    @Autowired
    private ServiceCategoryService serviceCategoryService;

    @Operation(summary = "获取服务列表", description = "获取所有可用的服务列表，支持分页和多条件筛选")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功获取服务列表"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "请求参数错误")
    })
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<PetService>>> getServices(
            @Parameter(description = "服务名称关键字") @RequestParam(required = false) String name,
            @Parameter(description = "最低价格") @RequestParam(required = false) Double minPrice,
            @Parameter(description = "最高价格") @RequestParam(required = false) Double maxPrice,
            @Parameter(description = "最小时长（分钟）") @RequestParam(required = false) Integer minDuration,
            @Parameter(description = "最大时长（分钟）") @RequestParam(required = false) Integer maxDuration,
            @Parameter(description = "服务状态") @RequestParam(required = false) String status,
            @Parameter(description = "服务类型：grooming/medical/boarding/training/transportation/funeral/other") @RequestParam(required = false) String serviceType,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize) {
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> servicePage = serviceService.searchServices(
                    name, minPrice, maxPrice, minDuration, maxDuration, status, page, pageSize);
            
            PageResponse<PetService> response = PageResponse.<PetService>builder()
                    .data(servicePage.getRecords())
                    .total(servicePage.getTotal())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages((int) servicePage.getPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PetService>> getServiceById(@PathVariable Integer id) {
        PetService service = serviceService.findById(id);
        if (service == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "Service not found"));
        }
        return ResponseEntity.ok(ApiResponse.success(service));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<PetService>>> searchServices(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer merchantId,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String sortOrder,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> servicePage = serviceService.searchServices(
                keyword, merchantId, sortBy, sortOrder, page, pageSize);
        return ResponseEntity.ok(ApiResponse.success(servicePage.getRecords()));
    }

    @GetMapping("/recommended")
    public ResponseEntity<ApiResponse<List<PetService>>> getRecommendedServices(
            @RequestParam(required = false) Integer limit) {
        if (limit == null) {
            limit = 10;
        }
        List<PetService> services = serviceService.getRecommendedServices(limit);
        return ResponseEntity.ok(ApiResponse.success(services));
    }

    @Operation(summary = "根据分类获取服务列表", description = "根据服务分类 ID 获取该分类下的所有服务")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功获取服务列表"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "分类不存在")
    })
    @GetMapping("/by-category/{categoryId}")
    public ResponseEntity<ApiResponse<List<PetService>>> getServicesByCategory(
            @Parameter(description = "分类 ID", required = true) @PathVariable Integer categoryId) {
        try {
            ServiceCategory category = serviceCategoryService.findById(categoryId);
            if (category == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分类不存在"));
            }
            
            List<PetService> services = serviceService.findAll();
            List<PetService> filteredServices = services.stream()
                    .filter(service -> "enabled".equals(service.getStatus()))
                    .filter(service -> categoryId.equals(service.getMerchantId()))
                    .collect(java.util.stream.Collectors.toList());
            
            return ResponseEntity.ok(ApiResponse.success(filteredServices));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "高级搜索服务", description = "支持多个条件组合搜索服务，包括关键字、类型、价格区间、时长区间等")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功获取服务列表"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "请求参数错误")
    })
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<PetService>>> searchServices(
            @Parameter(description = "搜索关键字（服务名称或描述）") @RequestParam(required = false) String keyword,
            @Parameter(description = "商家 ID") @RequestParam(required = false) Integer merchantId,
            @Parameter(description = "服务类型：grooming/medical/boarding/training/transportation/funeral/other") @RequestParam(required = false) String serviceType,
            @Parameter(description = "分类 ID") @RequestParam(required = false) Integer categoryId,
            @Parameter(description = "最低价格") @RequestParam(required = false) Double minPrice,
            @Parameter(description = "最高价格") @RequestParam(required = false) Double maxPrice,
            @Parameter(description = "最小时长（分钟）") @RequestParam(required = false) Integer minDuration,
            @Parameter(description = "最大时长（分钟）") @RequestParam(required = false) Integer maxDuration,
            @Parameter(description = "排序字段（price/duration/createdAt）") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "排序方向（asc/desc）") @RequestParam(defaultValue = "desc") String sortOrder,
            @Parameter(description = "页码，从 0 开始") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "每页大小") @RequestParam(defaultValue = "10") int pageSize) {
        try {
            List<String> validTypes = Arrays.asList("grooming", "medical", "boarding", "training", "transportation", "funeral", "other");
            if (serviceType != null && !validTypes.contains(serviceType.toLowerCase())) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的服务类型，只能是：grooming/medical/boarding/training/transportation/funeral/other"));
            }
            
            List<String> validSortBy = Arrays.asList("price", "duration", "createdAt");
            if (!validSortBy.contains(sortBy)) {
                sortBy = "createdAt";
            }
            
            if (!"asc".equalsIgnoreCase(sortOrder) && !"desc".equalsIgnoreCase(sortOrder)) {
                sortOrder = "desc";
            }
            
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> servicePage = serviceService.searchServices(
                    keyword, merchantId, sortBy, sortOrder, page, pageSize);
            
            List<PetService> services = servicePage.getRecords();
            
            if (serviceType != null && !serviceType.trim().isEmpty()) {
                final String typeFilter = serviceType.toLowerCase();
                services = services.stream()
                        .filter(s -> typeFilter.equals(s.getServiceType()))
                        .collect(java.util.stream.Collectors.toList());
            }
            
            if (minPrice != null) {
                final Double minPriceFilter = minPrice;
                services = services.stream()
                        .filter(s -> s.getPrice() != null && s.getPrice().doubleValue() >= minPriceFilter.doubleValue())
                        .collect(java.util.stream.Collectors.toList());
            }
            
            if (maxPrice != null) {
                final Double maxPriceFilter = maxPrice;
                services = services.stream()
                        .filter(s -> s.getPrice() != null && s.getPrice().doubleValue() <= maxPriceFilter.doubleValue())
                        .collect(java.util.stream.Collectors.toList());
            }
            
            if (minDuration != null) {
                final Integer minDurationFilter = minDuration;
                services = services.stream()
                        .filter(s -> s.getDuration() != null && s.getDuration() >= minDurationFilter)
                        .collect(java.util.stream.Collectors.toList());
            }
            
            if (maxDuration != null) {
                final Integer maxDurationFilter = maxDuration;
                services = services.stream()
                        .filter(s -> s.getDuration() != null && s.getDuration() <= maxDurationFilter)
                        .collect(java.util.stream.Collectors.toList());
            }
            
            PageResponse<PetService> response = PageResponse.<PetService>builder()
                    .data(services)
                    .total(servicePage.getTotal())
                    .page(page)
                    .pageSize(pageSize)
                    .totalPages((int) servicePage.getPages())
                    .build();
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "搜索服务失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取所有服务类型", description = "获取系统中所有可用的服务类型列表")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功获取服务类型列表")
    })
    @GetMapping("/types")
    public ResponseEntity<ApiResponse<List<Map<String, String>>>> getServiceTypes() {
        try {
            List<Map<String, String>> types = new java.util.ArrayList<>();
            
            Map<String, String> grooming = new HashMap<>();
            grooming.put("value", "grooming");
            grooming.put("label", "美容洗护");
            grooming.put("description", "宠物美容、洗澡、造型设计等服务");
            types.add(grooming);
            
            Map<String, String> medical = new HashMap<>();
            medical.put("value", "medical");
            medical.put("label", "医疗服务");
            medical.put("description", "宠物医疗、疫苗接种、健康检查等服务");
            types.add(medical);
            
            Map<String, String> boarding = new HashMap<>();
            boarding.put("value", "boarding");
            boarding.put("label", "寄养服务");
            boarding.put("description", "宠物寄养、托管、短期照顾等服务");
            types.add(boarding);
            
            Map<String, String> training = new HashMap<>();
            training.put("value", "training");
            training.put("label", "训练服务");
            training.put("description", "宠物行为训练、技能培养等服务");
            types.add(training);
            
            Map<String, String> transportation = new HashMap<>();
            transportation.put("value", "transportation");
            transportation.put("label", "出行服务");
            transportation.put("description", "宠物托运、接送、专车服务等服务");
            types.add(transportation);
            
            Map<String, String> funeral = new HashMap<>();
            funeral.put("value", "funeral");
            funeral.put("label", "殡葬服务");
            funeral.put("description", "宠物安乐死、火化、埋葬等服务");
            types.add(funeral);
            
            Map<String, String> other = new HashMap<>();
            other.put("value", "other");
            other.put("label", "其他服务");
            other.put("description", "其他未分类的宠物服务");
            types.add(other);
            
            return ResponseEntity.ok(ApiResponse.success(types));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务类型列表失败：" + e.getMessage()));
        }
    }
}