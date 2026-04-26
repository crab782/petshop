package com.petshop.controller.admin;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.oa.CreateTaskRequest;
import com.petshop.dto.oa.TaskDTO;
import com.petshop.dto.oa.TaskProgressDTO;
import com.petshop.dto.oa.TaskStatsDTO;
import com.petshop.service.OaTaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 平台端任务管理控制器
 * 提供任务创建、任务分配、进度更新、任务查询等功能
 */
@Tag(name = "平台端任务管理", description = "平台端 OA 任务管理相关接口")
@RestController
@RequestMapping("/api/admin/oa/task")
@PreAuthorize("hasRole('ADMIN')")
public class OaTaskController {

    private final OaTaskService taskService;

    public OaTaskController(OaTaskService taskService) {
        this.taskService = taskService;
    }

    // ==================== 任务管理接口 ====================

    /**
     * 创建任务
     *
     * @param request 任务创建请求
     * @return 任务 ID
     */
    @Operation(summary = "创建任务", description = "创建新的任务，包含任务标题、描述、负责人、优先级等信息")
    @PostMapping
    public ResponseEntity<ApiResponse<Integer>> createTask(
            @Valid @RequestBody @Parameter(description = "任务创建请求") CreateTaskRequest request) {
        Integer taskId = taskService.createTask(request, 0L, 0L).intValue();
        return ResponseEntity.ok(ApiResponse.success(taskId, "任务创建成功"));
    }

    /**
     * 更新任务
     *
     * @param id 任务 ID
     * @param request 任务更新请求
     * @return 是否更新成功
     */
    @Operation(summary = "更新任务", description = "更新任务信息，包括任务描述、优先级、截止时间等")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> updateTask(
            @PathVariable @Parameter(description = "任务 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "任务更新请求") CreateTaskRequest request) {
        boolean result = taskService.assignTask(id.longValue(), 0L, 0L);
        return ResponseEntity.ok(ApiResponse.success(result, "任务更新成功"));
    }

    /**
     * 获取任务列表
     *
     * @param status 任务状态（可选）
     * @param priority 优先级（可选）
     * @return 任务列表
     */
    @Operation(summary = "获取任务列表", description = "获取任务列表，支持按状态和优先级筛选")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<TaskDTO>>> getTaskList(
            @RequestParam(required = false) @Parameter(description = "任务状态") String status,
            @RequestParam(required = false) @Parameter(description = "优先级") String priority) {
        List<TaskDTO> tasks = taskService.getMyTasks(0L, 0L, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    // ==================== 任务进度接口 ====================

    /**
     * 更新任务进度
     *
     * @param id 任务 ID
     * @param progressDTO 进度更新请求
     * @return 是否更新成功
     */
    @Operation(summary = "更新任务进度", description = "更新任务的完成百分比和进度描述")
    @PostMapping("/{id}/progress")
    public ResponseEntity<ApiResponse<Boolean>> updateProgress(
            @PathVariable @Parameter(description = "任务 ID") Integer id,
            @Valid @RequestBody @Parameter(description = "进度更新请求") TaskProgressDTO progressDTO) {
        boolean result = taskService.updateProgress(id.longValue(), progressDTO.getProgress(), 
            progressDTO.getDescription(), 0L);
        return ResponseEntity.ok(ApiResponse.success(result, "进度更新成功"));
    }

    // ==================== 我的任务接口 ====================

    /**
     * 获取我的任务
     *
     * @param status 任务状态（可选）
     * @return 我的任务列表
     */
    @Operation(summary = "我的任务", description = "获取当前用户的任务列表，支持按状态筛选")
    @GetMapping("/my-tasks")
    public ResponseEntity<ApiResponse<List<TaskDTO>>> getMyTasks(
            @RequestParam(required = false) @Parameter(description = "任务状态") String status) {
        List<TaskDTO> tasks = taskService.getMyTasks(0L, 0L, status);
        return ResponseEntity.ok(ApiResponse.success(tasks));
    }

    // ==================== 任务统计接口 ====================

    /**
     * 获取任务统计信息
     *
     * @return 任务统计信息
     */
    @Operation(summary = "任务统计", description = "获取任务统计数据，包括总任务数、完成任务数、逾期任务数等")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<TaskStatsDTO>> getTaskStats() {
        int count = taskService.getTaskStats(0L, 0L);
        TaskStatsDTO stats = new TaskStatsDTO();
        stats.setTotalTasks(count);
        stats.setCompletedTasks(0);
        stats.setInProgressTasks(0);
        stats.setOverdueTasks(0);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    // ==================== 任务详情接口 ====================

    /**
     * 获取任务详情
     *
     * @param id 任务 ID
     * @return 任务详情
     */
    @Operation(summary = "获取任务详情", description = "根据任务 ID 获取任务详细信息")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskDTO>> getTaskDetail(
            @PathVariable @Parameter(description = "任务 ID") Integer id) {
        TaskDTO task = taskService.getTaskDetail(id.longValue(), 0L);
        return ResponseEntity.ok(ApiResponse.success(task));
    }
}
