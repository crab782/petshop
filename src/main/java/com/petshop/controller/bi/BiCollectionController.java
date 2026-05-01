package com.petshop.controller.bi;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiCollectionTaskDTO;
import com.petshop.entity.bi.BiCollectionLog;
import com.petshop.entity.bi.BiCollectionTask;
import com.petshop.exception.BusinessException;
import com.petshop.dto.response.ApiResponse;
import com.petshop.service.bi.BiCollectionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

/**
 * BI 数据采集控制器
 * 提供数据采集任务的 REST API 接口
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/bi/collection")
@Tag(name = "BI 数据采集管理", description = "BI 数据采集任务管理相关接口")
@PreAuthorize("hasRole('ADMIN')")
public class BiCollectionController {

    private final BiCollectionService biCollectionService;

    public BiCollectionController(BiCollectionService biCollectionService) {
        this.biCollectionService = biCollectionService;
    }

    /**
     * 手动触发数据采集
     *
     * @param collectionType 采集类型：user/merchant/product/order/service/marketing
     * @return 操作结果
     */
    @PostMapping("/manual")
    @Operation(summary = "手动触发数据采集", description = "根据指定的采集类型手动触发数据采集任务")
    public ApiResponse<Void> manualTriggerCollection(
            @Parameter(description = "采集类型", required = true, 
                      example = "user") @RequestParam String collectionType) {
        log.info("手动触发数据采集，类型：{}", collectionType);
        
        try {
            biCollectionService.manualTriggerCollection(collectionType);
            return ApiResponse.success("数据采集任务已触发");
        } catch (BusinessException e) {
            log.error("手动触发数据采集失败", e);
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("手动触发数据采集异常", e);
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
    }

    /**
     * 分页查询采集日志
     *
     * @param current     当前页码
     * @param size        每页大小
     * @param taskType    任务类型
     * @param status      采集状态
     * @param startTime   开始时间
     * @param endTime     结束时间
     * @return 采集日志分页数据
     */
    @GetMapping("/logs")
    @Operation(summary = "查询采集日志", description = "分页查询数据采集日志，支持多种筛选条件")
    public ApiResponse<IPage<BiCollectionLog>> getCollectionLogs(
            @Parameter(description = "当前页码", example = "1") @RequestParam(defaultValue = "1") Integer current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "任务类型") @RequestParam(required = false) String taskType,
            @Parameter(description = "采集状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始时间") @RequestParam(required = false) 
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) 
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        log.debug("查询采集日志，current={}, size={}, taskType={}, status={}, startTime={}, endTime={}", 
                  current, size, taskType, status, startTime, endTime);
        
        try {
            Page<BiCollectionLog> page = new Page<>(current, size);
            IPage<BiCollectionLog> result = biCollectionService.getCollectionLogs(
                    page, taskType, status, startTime, endTime);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("查询采集日志失败", e);
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
    }

    /**
     * 分页查询采集任务
     *
     * @param current  当前页码
     * @param size     每页大小
     * @return 采集任务分页数据
     */
    @GetMapping("/tasks")
    @Operation(summary = "查询采集任务", description = "分页查询数据采集任务列表")
    public ApiResponse<IPage<BiCollectionTask>> getCollectionTasks(
            @Parameter(description = "当前页码", example = "1") @RequestParam(defaultValue = "1") Integer current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size) {
        
        log.debug("查询采集任务，current={}, size={}", current, size);
        
        try {
            Page<BiCollectionTask> page = new Page<>(current, size);
            IPage<BiCollectionTask> result = biCollectionService.getCollectionTasks(page);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("查询采集任务失败", e);
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
    }

    /**
     * 创建采集任务
     *
     * @param taskDTO 任务 DTO
     * @return 创建的任务
     */
    @PostMapping("/tasks")
    @Operation(summary = "创建采集任务", description = "创建新的数据采集任务")
    public ApiResponse<BiCollectionTask> createCollectionTask(
            @Parameter(description = "采集任务 DTO", required = true) 
            @RequestBody BiCollectionTaskDTO taskDTO) {
        
        log.info("创建采集任务：{}", taskDTO.getTaskName());
        
        try {
            BiCollectionTask task = biCollectionService.createCollectionTask(taskDTO);
            return ApiResponse.success("创建成功", task);
        } catch (BusinessException e) {
            log.error("创建采集任务失败", e);
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("创建采集任务异常", e);
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
    }

    /**
     * 更新采集任务
     *
     * @param id      任务 ID
     * @param taskDTO 任务 DTO
     * @return 更新后的任务
     */
    @PutMapping("/tasks/{id}")
    @Operation(summary = "更新采集任务", description = "更新指定的数据采集任务")
    public ApiResponse<BiCollectionTask> updateCollectionTask(
            @Parameter(description = "任务 ID", required = true) @PathVariable Long id,
            @Parameter(description = "采集任务 DTO", required = true) 
            @RequestBody BiCollectionTaskDTO taskDTO) {
        
        log.info("更新采集任务，ID: {}", id);
        
        try {
            BiCollectionTask task = biCollectionService.updateCollectionTask(id, taskDTO);
            return ApiResponse.success("更新成功", task);
        } catch (BusinessException e) {
            log.error("更新采集任务失败", e);
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("更新采集任务异常", e);
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
    }

    /**
     * 删除采集任务
     *
     * @param id 任务 ID
     * @return 操作结果
     */
    @DeleteMapping("/tasks/{id}")
    @Operation(summary = "删除采集任务", description = "删除指定的数据采集任务")
    public ApiResponse<Void> deleteCollectionTask(
            @Parameter(description = "任务 ID", required = true) @PathVariable Long id) {
        
        log.info("删除采集任务，ID: {}", id);
        
        try {
            biCollectionService.deleteCollectionTask(id);
            return ApiResponse.success("删除成功");
        } catch (BusinessException e) {
            log.error("删除采集任务失败", e);
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("删除采集任务异常", e);
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
    }

    /**
     * 执行采集任务
     *
     * @param id 任务 ID
     * @return 操作结果
     */
    @PostMapping("/tasks/{id}/execute")
    @Operation(summary = "执行采集任务", description = "立即执行指定的数据采集任务")
    public ApiResponse<Void> executeCollectionTask(
            @Parameter(description = "任务 ID", required = true) @PathVariable Long id) {
        
        log.info("执行采集任务，ID: {}", id);
        
        try {
            biCollectionService.executeCollectionTask(id);
            return ApiResponse.success("任务执行成功");
        } catch (BusinessException e) {
            log.error("执行采集任务失败", e);
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("执行采集任务异常", e);
            return ApiResponse.error("系统错误：" + e.getMessage());
        }
    }
}
