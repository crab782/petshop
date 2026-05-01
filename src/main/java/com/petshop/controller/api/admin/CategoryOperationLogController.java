package com.petshop.controller.api.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.category.CategoryOperationLogDTO;
import com.petshop.dto.category.CategoryOperationLogQueryRequest;
import com.petshop.entity.category.CategoryOperationLog;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.category.CategoryOperationLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Tag(name = "类目操作日志管理", description = "类目与服务目录管理系统的操作日志 API")
@RestController
@RequestMapping("/api/admin/category-logs")
@PreAuthorize("hasRole('ADMIN')")
public class CategoryOperationLogController {

    @Autowired
    private CategoryOperationLogService categoryOperationLogService;

    @Operation(summary = "获取操作日志列表", description = "获取类目操作日志列表，支持多种筛选条件和分页")
    @GetMapping
    @RequirePermission(value = {"category:log:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLogs(
            @RequestParam(required = false) @Parameter(description = "操作人 ID") Integer operatorId,
            @RequestParam(required = false) @Parameter(description = "操作人类型（admin/merchant）") String operatorType,
            @RequestParam(required = false) @Parameter(description = "操作类型（create/update/delete/enable/disable/audit）") String operationType,
            @RequestParam(required = false) @Parameter(description = "目标类型（service_category/product_category/access_rule/attribute/template）") String targetType,
            @RequestParam(required = false) @Parameter(description = "目标 ID") Integer targetId,
            @RequestParam(required = false) @Parameter(description = "开始日期（yyyy-MM-dd）") String startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期（yyyy-MM-dd）") String endDate,
            @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword,
            @RequestParam(defaultValue = "0") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int pageSize) {
        
        CategoryOperationLogQueryRequest request = new CategoryOperationLogQueryRequest();
        request.setOperatorId(operatorId);
        request.setOperatorType(operatorType);
        request.setOperationType(operationType);
        request.setTargetType(targetType);
        request.setTargetId(targetId);
        request.setStartDate(startDate);
        request.setEndDate(endDate);
        request.setKeyword(keyword);
        request.setPage(page);
        request.setPageSize(pageSize);
        
        var logPage = categoryOperationLogService.queryLogs(request);
        
        List<CategoryOperationLogDTO> dtoList = logPage.getRecords().stream().map(record -> {
            CategoryOperationLogDTO dto = new CategoryOperationLogDTO();
            dto.setId(record.getId());
            dto.setOperatorId(record.getOperatorId());
            dto.setOperatorType(record.getOperatorType());
            dto.setOperationType(record.getOperationType());
            dto.setTargetType(record.getTargetType());
            dto.setTargetId(record.getTargetId());
            dto.setOperationDetail(record.getOperationDetail());
            dto.setIpAddress(record.getIpAddress());
            dto.setCreatedAt(record.getCreatedAt());
            dto.setUpdatedAt(record.getUpdatedAt());
            
            if ("service_category".equals(record.getTargetType()) || 
                "product_category".equals(record.getTargetType()) || 
                "template".equals(record.getTargetType())) {
                try {
                    String targetName = getTargetName(record.getTargetType(), record.getTargetId());
                    dto.setTargetName(targetName);
                } catch (Exception e) {
                    log.warn("获取目标名称失败：{}", e.getMessage());
                }
            }
            
            return dto;
        }).collect(Collectors.toList());
        
        return buildPageResult(dtoList, logPage.getTotal(), logPage.getPages(), page, pageSize);
    }

    @Operation(summary = "获取日志详情", description = "根据 ID 获取操作日志详情")
    @GetMapping("/{id}")
    @RequirePermission(value = {"category:log:view"})
    public ResponseEntity<ApiResponse<CategoryOperationLogDTO>> getLogDetail(
            @PathVariable @Parameter(description = "日志 ID") Integer id) {
        
        CategoryOperationLogDTO dto = categoryOperationLogService.getLogDetail(id);
        
        if (dto == null) {
            return ResponseEntity.status(404).body(ApiResponse.error("日志不存在"));
        }
        
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @Operation(summary = "导出操作日志", description = "导出符合条件的操作日志为 Excel 文件")
    @GetMapping("/export")
    @RequirePermission(value = {"category:log:export"})
    public ResponseEntity<byte[]> exportLogs(
            @RequestParam(required = false) @Parameter(description = "操作人 ID") Integer operatorId,
            @RequestParam(required = false) @Parameter(description = "操作人类型（admin/merchant）") String operatorType,
            @RequestParam(required = false) @Parameter(description = "操作类型（create/update/delete/enable/disable/audit）") String operationType,
            @RequestParam(required = false) @Parameter(description = "目标类型（service_category/product_category/access_rule/attribute/template）") String targetType,
            @RequestParam(required = false) @Parameter(description = "目标 ID") Integer targetId,
            @RequestParam(required = false) @Parameter(description = "开始日期（yyyy-MM-dd）") String startDate,
            @RequestParam(required = false) @Parameter(description = "结束日期（yyyy-MM-dd）") String endDate,
            @RequestParam(required = false) @Parameter(description = "搜索关键字") String keyword) {
        
        CategoryOperationLogQueryRequest request = new CategoryOperationLogQueryRequest();
        request.setOperatorId(operatorId);
        request.setOperatorType(operatorType);
        request.setOperationType(operationType);
        request.setTargetType(targetType);
        request.setTargetId(targetId);
        request.setStartDate(startDate);
        request.setEndDate(endDate);
        request.setKeyword(keyword);
        
        List<CategoryOperationLog> logs = categoryOperationLogService.exportLogs(request);
        
        String csvContent = buildCsvContent(logs);
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv;charset=UTF-8"));
        headers.setContentDispositionFormData("attachment", 
            URLEncoder.encode("category_operation_logs.csv", StandardCharsets.UTF_8));
        
        return ResponseEntity.ok()
                .headers(headers)
                .body(csvContent.getBytes(StandardCharsets.UTF_8));
    }

    @Operation(summary = "获取目标对象的日志", description = "获取指定目标对象的所有操作日志")
    @GetMapping("/target/{targetType}/{targetId}")
    @RequirePermission(value = {"category:log:view"})
    public ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>> getLogsByTarget(
            @PathVariable @Parameter(description = "目标类型") String targetType,
            @PathVariable @Parameter(description = "目标 ID") Integer targetId) {
        
        List<CategoryOperationLog> logs = categoryOperationLogService.getByTargetId(targetType, targetId);
        
        List<CategoryOperationLogDTO> dtoList = logs.stream().map(log -> {
            CategoryOperationLogDTO dto = new CategoryOperationLogDTO();
            dto.setId(log.getId());
            dto.setOperatorId(log.getOperatorId());
            dto.setOperatorType(log.getOperatorType());
            dto.setOperationType(log.getOperationType());
            dto.setTargetType(log.getTargetType());
            dto.setTargetId(log.getTargetId());
            dto.setOperationDetail(log.getOperationDetail());
            dto.setIpAddress(log.getIpAddress());
            dto.setCreatedAt(log.getCreatedAt());
            dto.setUpdatedAt(log.getUpdatedAt());
            return dto;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(dtoList));
    }

    @Operation(summary = "获取操作人的日志", description = "获取指定操作人的所有操作日志")
    @GetMapping("/operator/{operatorType}/{operatorId}")
    @RequirePermission(value = {"category:log:view"})
    public ResponseEntity<ApiResponse<List<CategoryOperationLogDTO>>> getLogsByOperator(
            @PathVariable @Parameter(description = "操作人类型") String operatorType,
            @PathVariable @Parameter(description = "操作人 ID") Integer operatorId) {
        
        List<CategoryOperationLog> logs = categoryOperationLogService.getByOperatorId(operatorType, operatorId);
        
        List<CategoryOperationLogDTO> dtoList = logs.stream().map(log -> {
            CategoryOperationLogDTO dto = new CategoryOperationLogDTO();
            dto.setId(log.getId());
            dto.setOperatorId(log.getOperatorId());
            dto.setOperatorType(log.getOperatorType());
            dto.setOperationType(log.getOperationType());
            dto.setTargetType(log.getTargetType());
            dto.setTargetId(log.getTargetId());
            dto.setOperationDetail(log.getOperationDetail());
            dto.setIpAddress(log.getIpAddress());
            dto.setCreatedAt(log.getCreatedAt());
            dto.setUpdatedAt(log.getUpdatedAt());
            return dto;
        }).collect(Collectors.toList());
        
        return ResponseEntity.ok(ApiResponse.success(dtoList));
    }

    private ResponseEntity<ApiResponse<Map<String, Object>>> buildPageResult(
            List<?> content, long totalElements, long totalPages, int page, int pageSize) {
        Map<String, Object> result = new HashMap<>();
        result.put("content", content);
        result.put("totalElements", totalElements);
        result.put("totalPages", totalPages);
        result.put("number", page);
        result.put("size", pageSize);
        result.put("hasNext", page < totalPages - 1);
        result.put("hasPrevious", page > 0);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    private String getTargetName(String targetType, Integer targetId) {
        return categoryOperationLogService.getLogDetail(targetId).getTargetName();
    }

    private String buildCsvContent(List<CategoryOperationLog> logs) {
        StringBuilder sb = new StringBuilder();
        
        sb.append("日志 ID，操作人 ID，操作人类型，操作类型，目标类型，目标 ID,IP 地址，创建时间\n");
        
        for (CategoryOperationLog log : logs) {
            sb.append(log.getId()).append(",");
            sb.append(log.getOperatorId()).append(",");
            sb.append(log.getOperatorType()).append(",");
            sb.append(log.getOperationType()).append(",");
            sb.append(log.getTargetType()).append(",");
            sb.append(log.getTargetId()).append(",");
            sb.append(log.getIpAddress() != null ? log.getIpAddress() : "").append(",");
            sb.append(log.getCreatedAt()).append("\n");
        }
        
        return sb.toString();
    }
}
