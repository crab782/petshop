package com.petshop.controller;

import com.petshop.dto.response.ApiResponse;
import com.petshop.integration.tool.ToolRequest;
import com.petshop.integration.tool.ToolResult;
import com.petshop.integration.tool.ToolService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/integration/tool")
@RequiredArgsConstructor
@Tag(name = "工具集成", description = "第三方工具集成接口")
public class ToolIntegrationController {
    
    private final ToolService toolService;
    
    @PostMapping("/execute")
    @Operation(summary = "执行工具操作", description = "执行指定工具的操作")
    public ResponseEntity<ApiResponse<ToolResult>> executeTool(
            @RequestBody ToolRequest request,
            Authentication authentication) {
        
        try {
            if (authentication != null && authentication.isAuthenticated()) {
                request.setUserId(getCurrentUserId(authentication));
                request.setUserName(authentication.getName());
            }
            
            ToolResult result = toolService.executeTool(request);
            
            if (result.getSuccess()) {
                return ResponseEntity.ok(ApiResponse.success(result));
            } else {
                return ResponseEntity.ok(ApiResponse.error(
                    result.getErrorCode() != null ? result.getErrorCode() : "TOOL_ERROR",
                    result.getErrorMessage() != null ? result.getErrorMessage() : "工具执行失败"
                ));
            }
        } catch (Exception e) {
            log.error("执行工具操作失败: {}", e.getMessage(), e);
            return ResponseEntity.ok(ApiResponse.error("EXECUTION_ERROR", "执行工具操作失败: " + e.getMessage()));
        }
    }
    
    @GetMapping("/available")
    @Operation(summary = "获取可用工具列表", description = "获取所有可用工具的列表")
    public ResponseEntity<ApiResponse<List<String>>> getAvailableTools() {
        try {
            List<String> tools = toolService.getAvailableTools();
            return ResponseEntity.ok(ApiResponse.success(tools));
        } catch (Exception e) {
            log.error("获取可用工具列表失败: {}", e.getMessage(), e);
            return ResponseEntity.ok(ApiResponse.error("GET_TOOLS_ERROR", "获取可用工具列表失败"));
        }
    }
    
    @GetMapping("/status/{toolType}")
    @Operation(summary = "检查工具状态", description = "检查指定工具是否可用")
    public ResponseEntity<ApiResponse<Boolean>> checkToolStatus(
            @Parameter(description = "工具类型") @PathVariable String toolType) {
        try {
            boolean available = toolService.isToolAvailable(toolType);
            return ResponseEntity.ok(ApiResponse.success(available));
        } catch (Exception e) {
            log.error("检查工具状态失败: {}", e.getMessage(), e);
            return ResponseEntity.ok(ApiResponse.error("CHECK_STATUS_ERROR", "检查工具状态失败"));
        }
    }
    
    @PostMapping("/batch")
    @Operation(summary = "批量执行工具操作", description = "批量执行多个工具操作")
    public ResponseEntity<ApiResponse<List<ToolResult>>> batchExecute(
            @RequestBody List<ToolRequest> requests,
            Authentication authentication) {
        
        try {
            Long userId = null;
            String userName = null;
            
            if (authentication != null && authentication.isAuthenticated()) {
                userId = getCurrentUserId(authentication);
                userName = authentication.getName();
            }
            
            List<ToolResult> results = new java.util.ArrayList<>();
            
            for (ToolRequest request : requests) {
                if (userId != null) {
                    request.setUserId(userId);
                    request.setUserName(userName);
                }
                
                ToolResult result = toolService.executeTool(request);
                results.add(result);
            }
            
            return ResponseEntity.ok(ApiResponse.success(results));
        } catch (Exception e) {
            log.error("批量执行工具操作失败: {}", e.getMessage(), e);
            return ResponseEntity.ok(ApiResponse.error("BATCH_ERROR", "批量执行工具操作失败"));
        }
    }
    
    @GetMapping("/config/{toolType}")
    @Operation(summary = "获取工具配置", description = "获取指定工具的配置信息")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getToolConfig(
            @Parameter(description = "工具类型") @PathVariable String toolType) {
        try {
            Map<String, Object> config = Map.of(
                "toolType", toolType,
                "enabled", toolService.isToolAvailable(toolType),
                "timestamp", System.currentTimeMillis()
            );
            
            return ResponseEntity.ok(ApiResponse.success(config));
        } catch (Exception e) {
            log.error("获取工具配置失败: {}", e.getMessage(), e);
            return ResponseEntity.ok(ApiResponse.error("GET_CONFIG_ERROR", "获取工具配置失败"));
        }
    }
    
    private Long getCurrentUserId(Authentication authentication) {
        try {
            Object principal = authentication.getPrincipal();
            if (principal instanceof org.springframework.security.core.userdetails.User) {
                return 1L;
            }
            return 1L;
        } catch (Exception e) {
            return null;
        }
    }
}
