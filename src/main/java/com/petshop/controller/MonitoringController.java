package com.petshop.controller;

import com.petshop.dto.AlertCreateRequest;
import com.petshop.dto.HealthCheckRequest;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.MonitoringAlert;
import com.petshop.service.MonitoringService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@Tag(name = "监控告警", description = "监控告警相关接口")
@RestController
@RequestMapping("/api/v1/monitoring")
public class MonitoringController {

    @Autowired
    private MonitoringService monitoringService;

    @Operation(summary = "创建告警", description = "创建新的监控告警")
    @PostMapping("/alerts")
    public ResponseEntity<ApiResponse<Long>> createAlert(
            @Parameter(description = "告警创建请求") @Valid @RequestBody AlertCreateRequest request) {
        Long alertId = monitoringService.createAlert(request);
        return ResponseEntity.ok(ApiResponse.success("告警创建成功", alertId));
    }

    @Operation(summary = "检查服务健康", description = "检查指定服务的健康状态")
    @PostMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> checkServiceHealth(
            @Parameter(description = "健康检查请求") @Valid @RequestBody HealthCheckRequest request) {
        Map<String, Object> result = monitoringService.checkServiceHealth(request);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "检测异常", description = "检测业务指标是否异常")
    @PostMapping("/anomaly")
    public ResponseEntity<ApiResponse<Map<String, Object>>> detectAnomaly(
            @Parameter(description = "指标类型") @RequestParam String metricType,
            @Parameter(description = "阈值") @RequestParam Double threshold) {
        Map<String, Object> result = monitoringService.detectAnomaly(metricType, threshold);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "按状态查询告警", description = "根据状态查询告警列表")
    @GetMapping("/alerts/status/{status}")
    public ResponseEntity<ApiResponse<List<MonitoringAlert>>> getAlertsByStatus(
            @Parameter(description = "告警状态") @PathVariable String status) {
        List<MonitoringAlert> alerts = monitoringService.getAlertsByStatus(status);
        return ResponseEntity.ok(ApiResponse.success(alerts));
    }

    @Operation(summary = "获取告警详情", description = "根据ID获取告警详情")
    @GetMapping("/alerts/{alertId}")
    public ResponseEntity<ApiResponse<MonitoringAlert>> getAlertById(
            @Parameter(description = "告警ID") @PathVariable Long alertId) {
        MonitoringAlert alert = monitoringService.getAlertById(alertId);
        return ResponseEntity.ok(ApiResponse.success(alert));
    }

    @Operation(summary = "发送告警通知", description = "发送告警通知")
    @PostMapping("/alerts/{alertId}/notify")
    public ResponseEntity<ApiResponse<Boolean>> sendAlertNotification(
            @Parameter(description = "告警ID") @PathVariable Long alertId) {
        boolean result = monitoringService.sendAlertNotification(alertId);
        return ResponseEntity.ok(ApiResponse.success(result ? "通知发送成功" : "通知发送失败", result));
    }

    @Operation(summary = "处理告警", description = "处理告警并标记为已解决")
    @PostMapping("/alerts/{alertId}/handle")
    public ResponseEntity<ApiResponse<Boolean>> handleAlert(
            @Parameter(description = "告警ID") @PathVariable Long alertId,
            @Parameter(description = "处理人ID") @RequestParam Long handlerId,
            @Parameter(description = "处理人姓名") @RequestParam(required = false) String handlerName,
            @Parameter(description = "处理备注") @RequestParam(required = false) String handleRemark,
            @Parameter(description = "解决方案") @RequestParam(required = false) String solution) {
        boolean result = monitoringService.handleAlert(alertId, handlerId, handlerName, handleRemark, solution);
        return ResponseEntity.ok(ApiResponse.success(result ? "处理成功" : "处理失败", result));
    }

    @Operation(summary = "忽略告警", description = "忽略告警")
    @PostMapping("/alerts/{alertId}/ignore")
    public ResponseEntity<ApiResponse<Boolean>> ignoreAlert(
            @Parameter(description = "告警ID") @PathVariable Long alertId,
            @Parameter(description = "处理人ID") @RequestParam Long handlerId,
            @Parameter(description = "处理人姓名") @RequestParam(required = false) String handlerName,
            @Parameter(description = "处理备注") @RequestParam(required = false) String handleRemark) {
        boolean result = monitoringService.ignoreAlert(alertId, handlerId, handlerName, handleRemark);
        return ResponseEntity.ok(ApiResponse.success(result ? "忽略成功" : "忽略失败", result));
    }

    @Operation(summary = "获取告警统计", description = "获取告警统计数据")
    @GetMapping("/alerts/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAlertStatistics() {
        Map<String, Object> statistics = monitoringService.getAlertStatistics();
        return ResponseEntity.ok(ApiResponse.success(statistics));
    }

    @Operation(summary = "按服务名称查询告警", description = "根据服务名称查询告警列表")
    @GetMapping("/alerts/service/{serviceName}")
    public ResponseEntity<ApiResponse<List<MonitoringAlert>>> getAlertsByServiceName(
            @Parameter(description = "服务名称") @PathVariable String serviceName) {
        List<MonitoringAlert> alerts = monitoringService.getAlertsByServiceName(serviceName);
        return ResponseEntity.ok(ApiResponse.success(alerts));
    }

    @Operation(summary = "按告警级别查询告警", description = "根据告警级别查询告警列表")
    @GetMapping("/alerts/level/{alertLevel}")
    public ResponseEntity<ApiResponse<List<MonitoringAlert>>> getAlertsByAlertLevel(
            @Parameter(description = "告警级别") @PathVariable String alertLevel) {
        List<MonitoringAlert> alerts = monitoringService.getAlertsByAlertLevel(alertLevel);
        return ResponseEntity.ok(ApiResponse.success(alerts));
    }
}
