package com.petshop.controller.api;

import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.dto.workflow.*;
import com.petshop.service.workflow.WorkflowService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "工作流管理", description = "工作流流程定义、实例和任务管理接口")
@RestController
@RequestMapping("/api/workflow")
@RequiredArgsConstructor
public class WorkflowController {

    private final WorkflowService workflowService;

    @Operation(summary = "部署流程定义")
    @PostMapping("/definitions")
    public ApiResponse<ProcessDefinitionDTO> deployProcess(@Valid @RequestBody ProcessDefinitionCreateRequest request) {
        ProcessDefinitionDTO result = workflowService.deployProcess(request);
        return ApiResponse.success(result);
    }

    @Operation(summary = "获取流程定义详情")
    @GetMapping("/definitions/{id}")
    public ApiResponse<ProcessDefinitionDTO> getProcessDefinition(@PathVariable String id) {
        ProcessDefinitionDTO result = workflowService.getProcessDefinition(id);
        return ApiResponse.success(result);
    }

    @Operation(summary = "查询流程定义列表")
    @GetMapping("/definitions")
    public ApiResponse<List<ProcessDefinitionDTO>> listProcessDefinitions(
            @RequestParam(required = false) String category) {
        List<ProcessDefinitionDTO> result = workflowService.listProcessDefinitions(category);
        return ApiResponse.success(result);
    }

    @Operation(summary = "挂起流程定义")
    @PostMapping("/definitions/{id}/suspend")
    public ApiResponse<Void> suspendProcessDefinition(@PathVariable String id) {
        workflowService.suspendProcessDefinition(id);
        return ApiResponse.success(null);
    }

    @Operation(summary = "激活流程定义")
    @PostMapping("/definitions/{id}/activate")
    public ApiResponse<Void> activateProcessDefinition(@PathVariable String id) {
        workflowService.activateProcessDefinition(id);
        return ApiResponse.success(null);
    }

    @Operation(summary = "删除流程定义")
    @DeleteMapping("/definitions/{id}")
    public ApiResponse<Void> deleteProcessDefinition(@PathVariable String id) {
        workflowService.deleteProcessDefinition(id);
        return ApiResponse.success(null);
    }

    @Operation(summary = "导出流程定义")
    @GetMapping("/definitions/{id}/export")
    public ResponseEntity<String> exportProcessDefinition(@PathVariable String id) {
        String bpmnXml = workflowService.exportProcessDefinition(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=process.bpmn20.xml")
                .contentType(MediaType.APPLICATION_XML)
                .body(bpmnXml);
    }

    @Operation(summary = "获取流程图")
    @GetMapping("/instances/{processInstanceId}/diagram")
    public ResponseEntity<byte[]> getProcessDiagram(@PathVariable String processInstanceId) {
        byte[] diagram = workflowService.getProcessDiagram(processInstanceId);
        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_PNG)
                .body(diagram);
    }

    @Operation(summary = "启动流程实例")
    @PostMapping("/instances")
    public ApiResponse<ProcessInstanceDTO> startProcess(
            @Valid @RequestBody ProcessInstanceStartRequest request) {
        ProcessInstanceDTO result = workflowService.startProcess(request);
        return ApiResponse.success(result);
    }

    @Operation(summary = "获取流程实例详情")
    @GetMapping("/instances/{processInstanceId}")
    public ApiResponse<ProcessInstanceDTO> getProcessInstance(@PathVariable String processInstanceId) {
        ProcessInstanceDTO result = workflowService.getProcessInstance(processInstanceId);
        return ApiResponse.success(result);
    }

    @Operation(summary = "查询流程实例列表")
    @GetMapping("/instances")
    public ApiResponse<PageResult<ProcessInstanceDTO>> listProcessInstances(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageResult<ProcessInstanceDTO> result = workflowService.listProcessInstances(status, page, size);
        return ApiResponse.success(result);
    }

    @Operation(summary = "挂起流程实例")
    @PostMapping("/instances/{processInstanceId}/suspend")
    public ApiResponse<Void> suspendProcessInstance(@PathVariable String processInstanceId) {
        workflowService.suspendProcessInstance(processInstanceId);
        return ApiResponse.success(null);
    }

    @Operation(summary = "激活流程实例")
    @PostMapping("/instances/{processInstanceId}/activate")
    public ApiResponse<Void> activateProcessInstance(@PathVariable String processInstanceId) {
        workflowService.activateProcessInstance(processInstanceId);
        return ApiResponse.success(null);
    }

    @Operation(summary = "终止流程实例")
    @PostMapping("/instances/{processInstanceId}/terminate")
    public ApiResponse<Void> terminateProcessInstance(
            @PathVariable String processInstanceId,
            @RequestParam String reason) {
        workflowService.terminateProcessInstance(processInstanceId, reason);
        return ApiResponse.success(null);
    }

    @Operation(summary = "获取任务详情")
    @GetMapping("/tasks/{taskId}")
    public ApiResponse<TaskDTO> getTask(@PathVariable String taskId) {
        TaskDTO result = workflowService.getTask(taskId);
        return ApiResponse.success(result);
    }

    @Operation(summary = "查询我的任务列表")
    @GetMapping("/tasks/my")
    public ApiResponse<PageResult<TaskDTO>> listMyTasks(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        String userId = userDetails.getUsername();
        PageResult<TaskDTO> result = workflowService.listMyTasks(userId, status, page, size);
        return ApiResponse.success(result);
    }

    @Operation(summary = "完成任务")
    @PostMapping("/tasks/{taskId}/complete")
    public ApiResponse<Void> completeTask(
            @PathVariable String taskId,
            @Valid @RequestBody TaskCompleteRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        request.setTaskId(taskId);
        String userId = userDetails.getUsername();
        workflowService.completeTask(request, userId);
        return ApiResponse.success(null);
    }

    @Operation(summary = "认领任务")
    @PostMapping("/tasks/{taskId}/claim")
    public ApiResponse<Void> claimTask(
            @PathVariable String taskId,
            @AuthenticationPrincipal UserDetails userDetails) {
        String userId = userDetails.getUsername();
        workflowService.claimTask(taskId, userId);
        return ApiResponse.success(null);
    }

    @Operation(summary = "转办任务")
    @PostMapping("/tasks/{taskId}/transfer")
    public ApiResponse<Void> transferTask(
            @PathVariable String taskId,
            @Valid @RequestBody TaskTransferRequest request) {
        request.setTaskId(taskId);
        workflowService.transferTask(request);
        return ApiResponse.success(null);
    }

    @Operation(summary = "委托任务")
    @PostMapping("/tasks/{taskId}/delegate")
    public ApiResponse<Void> delegateTask(
            @PathVariable String taskId,
            @RequestParam String targetUserId) {
        workflowService.delegateTask(taskId, targetUserId);
        return ApiResponse.success(null);
    }

    @Operation(summary = "获取任务评论")
    @GetMapping("/tasks/{taskId}/comments")
    public ApiResponse<List<TaskCommentDTO>> getTaskComments(@PathVariable String taskId) {
        List<TaskCommentDTO> result = workflowService.getTaskComments(taskId);
        return ApiResponse.success(result);
    }

    @Operation(summary = "添加任务评论")
    @PostMapping("/tasks/{taskId}/comments")
    public ApiResponse<Void> addTaskComment(
            @PathVariable String taskId,
            @RequestParam String message,
            @AuthenticationPrincipal UserDetails userDetails) {
        String userId = userDetails.getUsername();
        workflowService.addTaskComment(taskId, userId, message);
        return ApiResponse.success(null);
    }

    @Operation(summary = "获取流程监控信息")
    @GetMapping("/monitor/{processInstanceId}")
    public ApiResponse<ProcessMonitorDTO> getProcessMonitor(@PathVariable String processInstanceId) {
        ProcessMonitorDTO result = workflowService.getProcessMonitor(processInstanceId);
        return ApiResponse.success(result);
    }
}
