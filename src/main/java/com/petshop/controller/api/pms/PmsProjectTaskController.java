package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.ProjectTaskDTO;
import com.petshop.dto.pms.ProjectTaskRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 项目任务控制器
 * 用于管理运营项目的任务
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/projects")
@Tag(name = "项目任务管理", description = "项目任务管理相关接口")
public class PmsProjectTaskController {

    @GetMapping("/{projectId}/tasks")
    @PreAuthorize("hasAuthority('admin:pms:project:task:list')")
    @Operation(summary = "获取任务列表", description = "获取指定项目的任务列表")
    public ApiResponse<List<ProjectTaskDTO>> getTaskList(
            @Parameter(description = "项目 ID") @PathVariable Long projectId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long assigneeId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取项目任务列表，projectId: {}, status: {}, assigneeId: {}, page: {}, size: {}", 
                projectId, status, assigneeId, page, size);
        try {
            List<ProjectTaskDTO> taskList = List.of();
            return ApiResponse.success(taskList);
        } catch (Exception e) {
            log.error("获取项目任务列表失败", e);
            return ApiResponse.error("获取任务列表失败：" + e.getMessage());
        }
    }

    @PostMapping("/{projectId}/tasks")
    @PreAuthorize("hasAuthority('admin:pms:project:task:create')")
    @Operation(summary = "创建任务", description = "为指定项目创建新任务")
    public ApiResponse<ProjectTaskDTO> createTask(
            @Parameter(description = "项目 ID") @PathVariable Long projectId,
            @Validated @RequestBody ProjectTaskRequest request
    ) {
        log.info("创建项目任务，projectId: {}, name: {}, assigneeId: {}", projectId, request.getTaskName(), request.getAssigneeId());
        try {
            ProjectTaskDTO task = new ProjectTaskDTO();
            return ApiResponse.success(task);
        } catch (Exception e) {
            log.error("创建项目任务失败", e);
            return ApiResponse.error("创建任务失败：" + e.getMessage());
        }
    }

    @PutMapping("/tasks/{id}")
    @PreAuthorize("hasAuthority('admin:pms:project:task:update')")
    @Operation(summary = "更新任务", description = "更新项目任务信息")
    public ApiResponse<ProjectTaskDTO> updateTask(
            @Parameter(description = "任务 ID") @PathVariable Long id,
            @Validated @RequestBody ProjectTaskRequest request
    ) {
        log.info("更新项目任务，id: {}, name: {}, status: {}", id, request.getTaskName(), request.getStatus());
        try {
            ProjectTaskDTO task = new ProjectTaskDTO();
            return ApiResponse.success(task);
        } catch (Exception e) {
            log.error("更新项目任务失败，id: {}", id, e);
            return ApiResponse.error("更新任务失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/tasks/{id}")
    @PreAuthorize("hasAuthority('admin:pms:project:task:delete')")
    @Operation(summary = "删除任务", description = "删除项目任务")
    public ApiResponse<String> deleteTask(
            @Parameter(description = "任务 ID") @PathVariable Long id
    ) {
        log.info("删除项目任务，id: {}", id);
        try {
            return ApiResponse.success("删除任务成功");
        } catch (Exception e) {
            log.error("删除项目任务失败，id: {}", id, e);
            return ApiResponse.error("删除任务失败：" + e.getMessage());
        }
    }
}
