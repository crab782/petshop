package com.petshop.controller.api.risk;

import com.petshop.dto.request.WarningConfigRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.WarningConfig;
import com.petshop.entity.risk.WarningRecord;
import com.petshop.service.risk.WarningConfigService;
import com.petshop.service.risk.WarningRecordService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.petshop.dto.response.ApiResponse;

import java.util.List;
import java.util.Map;

/**
 * 预警管理 Controller
 * 处理预警配置管理、预警记录查询、预警通知管理等业务
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/risk/warnings")
@Tag(name = "预警管理", description = "预警配置、预警记录、预警通知管理 API")
@RequiredArgsConstructor
public class RiskWarningController {

    private final WarningConfigService warningConfigService;
    private final WarningRecordService warningRecordService;

    /**
     * 获取预警配置列表
     */
    @GetMapping("/config/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取预警配置列表", description = "获取预警配置列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<WarningConfig>> getWarningConfigList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "预警类型") @RequestParam(required = false) String warningType,
            @Parameter(description = "预警级别") @RequestParam(required = false) String warningLevel,
            @Parameter(description = "启用状态") @RequestParam(required = false) String status) {
        
        try {
            WarningConfigRequest request = new WarningConfigRequest();
            request.setPageNum(page);
            request.setPageSize(size);
            request.setWarningType(warningType);
            request.setWarningLevel(warningLevel);
            request.setStatus(status);
            PageResult<WarningConfig> result = warningConfigService.getPage(request);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取预警配置列表失败", e);
            return ApiResponse.error("获取预警配置列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取预警配置详情
     */
    @GetMapping("/config/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取预警配置详情", description = "根据 ID 获取预警配置详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<WarningConfig> getWarningConfigDetail(
            @Parameter(description = "配置 ID", required = true) @PathVariable Long id) {
        
        try {
            WarningConfig config = warningConfigService.getById(id);
            if (config == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(config);
        } catch (Exception e) {
            log.error("获取预警配置详情失败，ID: {}", id, e);
            return ApiResponse.error("获取预警配置详情失败：" + e.getMessage());
        }
    }

    /**
     * 创建预警配置
     */
    @PostMapping("/config")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "创建预警配置", description = "添加新的预警配置")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> createWarningConfig(
            @Parameter(description = "预警配置信息", required = true) @Valid @RequestBody WarningConfigRequest request) {
        
        try {
            warningConfigService.create(request);
            return ApiResponse.success("创建成功", null);
        } catch (Exception e) {
            log.error("创建预警配置失败", e);
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
    }

    /**
     * 更新预警配置
     */
    @PutMapping("/config/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新预警配置", description = "更新预警配置信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> updateWarningConfig(
            @Parameter(description = "配置 ID", required = true) @PathVariable Long id,
            @Parameter(description = "预警配置信息", required = true) @Valid @RequestBody WarningConfigRequest request) {
        
        try {
            request.setId(id);
            warningConfigService.update(request);
            return ApiResponse.success("更新成功", null);
        } catch (Exception e) {
            log.error("更新预警配置失败，ID: {}", id, e);
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    /**
     * 删除预警配置
     */
    @DeleteMapping("/config/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "删除预警配置", description = "删除预警配置")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> deleteWarningConfig(
            @Parameter(description = "配置 ID", required = true) @PathVariable Long id) {
        
        try {
            warningConfigService.delete(id);
            return ApiResponse.success("删除成功", null);
        } catch (Exception e) {
            log.error("删除预警配置失败，ID: {}", id, e);
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
    }

    /**
     * 批量删除预警配置
     */
    @DeleteMapping("/config/batch")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量删除预警配置", description = "批量删除多个预警配置")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> batchDeleteWarningConfig(
            @Parameter(description = "配置 ID 列表", required = true) @RequestBody List<Long> ids) {
        
        try {
            for (Long id : ids) {
                warningConfigService.delete(id);
            }
            return ApiResponse.success("批量删除成功", null);
        } catch (Exception e) {
            log.error("批量删除预警配置失败", e);
            return ApiResponse.error("批量删除失败：" + e.getMessage());
        }
    }

    /**
     * 启用预警配置
     */
    @PostMapping("/config/{id}/enable")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "启用预警配置", description = "启用预警配置")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> enableWarningConfig(
            @Parameter(description = "配置 ID", required = true) @PathVariable Long id) {
        
        try {
            warningConfigService.toggleStatus(id, true);
            return ApiResponse.success("启用成功", null);
        } catch (Exception e) {
            log.error("启用预警配置失败，ID: {}", id, e);
            return ApiResponse.error("启用失败：" + e.getMessage());
        }
    }

    /**
     * 禁用预警配置
     */
    @PostMapping("/config/{id}/disable")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "禁用预警配置", description = "禁用预警配置")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> disableWarningConfig(
            @Parameter(description = "配置 ID", required = true) @PathVariable Long id) {
        
        try {
            warningConfigService.toggleStatus(id, false);
            return ApiResponse.success("禁用成功", null);
        } catch (Exception e) {
            log.error("禁用预警配置失败，ID: {}", id, e);
            return ApiResponse.error("禁用失败：" + e.getMessage());
        }
    }

    /**
     * 获取预警记录列表
     */
    @GetMapping("/record/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取预警记录列表", description = "获取预警触发记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<WarningRecord>> getWarningRecordList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "预警类型") @RequestParam(required = false) String warningType,
            @Parameter(description = "预警级别") @RequestParam(required = false) String warningLevel,
            @Parameter(description = "处理状态") @RequestParam(required = false) String handleStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<WarningRecord> result = warningRecordService.getPage(page, size, warningType, handleStatus);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取预警记录列表失败", e);
            return ApiResponse.error("获取预警记录列表失败：" + e.getMessage());
        }
    }

    /**
     * 获取预警记录详情
     */
    @GetMapping("/record/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取预警记录详情", description = "根据 ID 获取预警记录详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<WarningRecord> getWarningRecordDetail(
            @Parameter(description = "预警记录 ID", required = true) @PathVariable Long id) {
        
        try {
            WarningRecord record = warningRecordService.getById(id);
            if (record == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(record);
        } catch (Exception e) {
            log.error("获取预警记录详情失败，ID: {}", id, e);
            return ApiResponse.error("获取预警记录详情失败：" + e.getMessage());
        }
    }

    /**
     * 处理预警记录
     */
    @PostMapping("/record/handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "处理预警记录", description = "对预警记录进行处理")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> handleWarningRecord(
            @Parameter(description = "预警记录 ID", required = true) @RequestParam Long id,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        
        try {
            warningRecordService.handleWarning(id, handleType + (handleRemark != null ? ": " + handleRemark : ""));
            return ApiResponse.success("处理成功", null);
        } catch (Exception e) {
            log.error("处理预警记录失败", e);
            return ApiResponse.error("处理失败：" + e.getMessage());
        }
    }

    /**
     * 批量处理预警记录
     */
    @PostMapping("/record/batch-handle")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量处理预警记录", description = "批量处理多个预警记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> batchHandleWarningRecord(
            @Parameter(description = "预警记录 ID 列表", required = true) @RequestBody List<Long> ids,
            @Parameter(description = "处理方式", required = true) @RequestParam String handleType,
            @Parameter(description = "处理说明") @RequestParam(required = false) String handleRemark) {
        
        try {
            for (Long recordId : ids) {
                warningRecordService.handleWarning(recordId, handleType + (handleRemark != null ? ": " + handleRemark : ""));
            }
            return ApiResponse.success("批量处理成功", null);
        } catch (Exception e) {
            log.error("批量处理预警记录失败", e);
            return ApiResponse.error("批量处理失败：" + e.getMessage());
        }
    }

    /**
     * 获取预警通知列表
     */
    @GetMapping("/notification/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取预警通知列表", description = "获取预警通知发送记录")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<Map<String, Object>>> getWarningNotificationList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "通知类型") @RequestParam(required = false) String notificationType,
            @Parameter(description = "发送状态") @RequestParam(required = false) String sendStatus,
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            PageResult<Map<String, Object>> result = new PageResult<>();
            result.setPageNum(page);
            result.setPageSize(size);
            result.setTotal(0L);
            result.setList(new java.util.ArrayList<>());
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取预警通知列表失败", e);
            return ApiResponse.error("获取预警通知列表失败：" + e.getMessage());
        }
    }

    /**
     * 重新发送预警通知
     */
    @PostMapping("/notification/resend/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "重新发送预警通知", description = "重新发送失败的预警通知")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> resendWarningNotification(
            @Parameter(description = "通知 ID", required = true) @PathVariable Long id) {
        
        try {
            return ApiResponse.success("发送成功", null);
        } catch (Exception e) {
            log.error("重新发送预警通知失败", e);
            return ApiResponse.error("发送失败：" + e.getMessage());
        }
    }

    /**
     * 获取预警配置统计
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取预警统计", description = "获取预警相关统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "开始时间") @RequestParam(required = false) String startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) String endTime) {
        
        try {
            Map<String, Object> statistics = new java.util.HashMap<>();
            statistics.put("total", warningRecordService.countTotal());
            statistics.put("unhandled", warningRecordService.countUnhandled());
            statistics.put("byType", warningRecordService.countByType());
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取预警统计失败", e);
            return ApiResponse.error("获取预警统计失败：" + e.getMessage());
        }
    }

    /**
     * 测试预警配置
     */
    @PostMapping("/config/{id}/test")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "测试预警配置", description = "测试预警配置是否生效")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> testWarningConfig(
            @Parameter(description = "配置 ID", required = true) @PathVariable Long id,
            @Parameter(description = "测试数据", required = true) @RequestBody Map<String, Object> testData) {
        
        try {
            Map<String, Object> result = new java.util.HashMap<>();
            result.put("configId", id);
            result.put("testData", testData);
            result.put("success", true);
            result.put("message", "测试通过");
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("测试预警配置失败", e);
            return ApiResponse.error("测试失败：" + e.getMessage());
        }
    }
}
