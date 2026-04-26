package com.petshop.controller.api.admin;

import com.petshop.dto.platform.*;
import com.petshop.service.platform.DataStatisticsService;
import com.petshop.service.platform.DataExportService;
import com.petshop.service.platform.DataWarningService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/**
 * 平台端数据统计 API 控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/data")
@Tag(name = "平台端 - 数据统计", description = "平台端数据统计相关 API 接口")
@SecurityRequirement(name = "sessionAuth")
public class DataStatisticsController {

    @Autowired
    private DataStatisticsService dataStatisticsService;

    @Autowired
    private DataExportService dataExportService;

    @Autowired
    private DataWarningService dataWarningService;

    /**
     * 检查管理员权限
     */
    private boolean isAdminAuthenticated() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            return authentication.getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_admin"));
        }
        return false;
    }

    /**
     * 获取概览数据
     */
    @Operation(summary = "获取概览数据", description = "获取平台的概览统计数据，包括用户数、商家数、订单数、营收等")
    @GetMapping("/overview")
    public ResponseEntity<DataOverviewDTO> getOverview() {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取概览数据");
        DataOverviewDTO overview = dataStatisticsService.getOverview();
        return ResponseEntity.ok(overview);
    }

    /**
     * 获取营收统计
     */
    @Operation(summary = "获取营收统计", description = "获取指定日期范围内的营收统计数据")
    @GetMapping("/revenue")
    public ResponseEntity<RevenueStatsDTO> getRevenueStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取营收统计：{} 至 {}", startDate, endDate);
        RevenueStatsDTO stats = dataStatisticsService.getRevenueStats(startDate, endDate);
        return ResponseEntity.ok(stats);
    }

    /**
     * 获取订单统计
     */
    @Operation(summary = "获取订单统计", description = "获取指定日期范围内的订单统计数据")
    @GetMapping("/orders")
    public ResponseEntity<OrderStatsDTO> getOrderStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取订单统计：{} 至 {}", startDate, endDate);
        OrderStatsDTO stats = dataStatisticsService.getOrderStats(startDate, endDate);
        return ResponseEntity.ok(stats);
    }

    /**
     * 获取用户统计
     */
    @Operation(summary = "获取用户统计", description = "获取指定日期范围内的用户统计数据")
    @GetMapping("/users")
    public ResponseEntity<UserStatsDTO> getUserStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取用户统计：{} 至 {}", startDate, endDate);
        UserStatsDTO stats = dataStatisticsService.getUserStats(startDate, endDate);
        return ResponseEntity.ok(stats);
    }

    /**
     * 获取店铺统计
     */
    @Operation(summary = "获取店铺统计", description = "获取指定日期范围内的店铺统计数据")
    @GetMapping("/shops")
    public ResponseEntity<ShopStatsDTO> getShopStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取店铺统计：{} 至 {}", startDate, endDate);
        ShopStatsDTO stats = dataStatisticsService.getShopStats(startDate, endDate);
        return ResponseEntity.ok(stats);
    }

    /**
     * 获取商品统计
     */
    @Operation(summary = "获取商品统计", description = "获取指定日期范围内的商品统计数据")
    @GetMapping("/products")
    public ResponseEntity<ProductStatsDTO> getProductStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") 
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取商品统计：{} 至 {}", startDate, endDate);
        ProductStatsDTO stats = dataStatisticsService.getProductStats(startDate, endDate);
        return ResponseEntity.ok(stats);
    }

    /**
     * 导出数据
     */
    @Operation(summary = "导出数据", description = "导出统计数据为 Excel 文件")
    @PostMapping("/export")
    public ResponseEntity<DataExportResponse> exportData(@RequestBody DataExportRequest request) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("导出数据：{}", request.getExportType());
        DataExportResponse response = dataExportService.exportData(request);
        return ResponseEntity.ok(response);
    }

    /**
     * 获取预警列表
     */
    @Operation(summary = "获取预警列表", description = "获取数据预警列表，支持按状态和级别筛选")
    @GetMapping("/warnings")
    public ResponseEntity<List<DataWarningDTO>> getWarnings(
            @Parameter(description = "预警状态：pending/processing/resolved/ignored") 
            @RequestParam(required = false) String status,
            @Parameter(description = "预警级别：low/medium/high/critical") 
            @RequestParam(required = false) String level) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取预警列表，status={}, level={}", status, level);
        List<DataWarningDTO> warnings = dataWarningService.getWarnings(status, level);
        return ResponseEntity.ok(warnings);
    }

    /**
     * 处理预警
     */
    @Operation(summary = "处理预警", description = "处理指定的数据预警")
    @PutMapping("/warnings/{id}/handle")
    public ResponseEntity<Boolean> handleWarning(
            @Parameter(description = "预警 ID") @PathVariable Long id,
            @Parameter(description = "处理人") @RequestParam String handler,
            @Parameter(description = "处理备注") @RequestParam(required = false) String remark) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("处理预警：{}, 处理人：{}", id, handler);
        boolean result = dataWarningService.handleWarning(id, handler, remark);
        return ResponseEntity.ok(result);
    }

    /**
     * 获取预警规则列表
     */
    @Operation(summary = "获取预警规则列表", description = "获取所有数据预警规则")
    @GetMapping("/warnings/rules")
    public ResponseEntity<List<WarningRuleDTO>> getWarningRules() {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("获取预警规则列表");
        List<WarningRuleDTO> rules = dataWarningService.getWarningRules();
        return ResponseEntity.ok(rules);
    }

    /**
     * 更新预警规则
     */
    @Operation(summary = "更新预警规则", description = "更新指定的数据预警规则")
    @PutMapping("/warnings/rules")
    public ResponseEntity<Boolean> updateWarningRule(@RequestBody WarningRuleDTO rule) {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("更新预警规则：{}", rule.getId());
        boolean result = dataWarningService.updateWarningRule(rule);
        return ResponseEntity.ok(result);
    }

    /**
     * 手动触发营收异常检查
     */
    @Operation(summary = "触发营收异常检查", description = "手动触发营收数据异常检查")
    @PostMapping("/check/revenue")
    public ResponseEntity<Void> checkRevenueAnomaly() {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("手动触发营收异常检查");
        dataWarningService.checkRevenueAnomaly();
        return ResponseEntity.ok().build();
    }

    /**
     * 手动触发订单异常检查
     */
    @Operation(summary = "触发订单异常检查", description = "手动触发订单数据异常检查")
    @PostMapping("/check/orders")
    public ResponseEntity<Void> checkOrderAnomaly() {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("手动触发订单异常检查");
        dataWarningService.checkOrderAnomaly();
        return ResponseEntity.ok().build();
    }

    /**
     * 手动触发用户异常检查
     */
    @Operation(summary = "触发用户异常检查", description = "手动触发用户数据异常检查")
    @PostMapping("/check/users")
    public ResponseEntity<Void> checkUserAnomaly() {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("手动触发用户异常检查");
        dataWarningService.checkUserAnomaly();
        return ResponseEntity.ok().build();
    }

    /**
     * 手动触发店铺异常检查
     */
    @Operation(summary = "触发店铺异常检查", description = "手动触发店铺数据异常检查")
    @PostMapping("/check/shops")
    public ResponseEntity<Void> checkShopAnomaly() {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("手动触发店铺异常检查");
        dataWarningService.checkShopAnomaly();
        return ResponseEntity.ok().build();
    }

    /**
     * 手动触发商品异常检查
     */
    @Operation(summary = "触发商品异常检查", description = "手动触发商品数据异常检查")
    @PostMapping("/check/products")
    public ResponseEntity<Void> checkProductAnomaly() {
        if (!isAdminAuthenticated()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        
        log.info("手动触发商品异常检查");
        dataWarningService.checkProductAnomaly();
        return ResponseEntity.ok().build();
    }
}
