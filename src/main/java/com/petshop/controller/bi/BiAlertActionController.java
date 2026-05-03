package com.petshop.controller.bi;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.bi.BiAlertActionDTO;
import com.petshop.dto.bi.BiAlertActionStatsDTO;
import com.petshop.entity.bi.BiAlertAction;
import com.petshop.mapper.bi.BiAlertActionMapper;
import com.petshop.service.bi.BiAlertActionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@RestController
@RequestMapping("/api/admin/bi/alert-actions")
@Tag(name = "BI 告警行动", description = "BI 告警行动管理接口")
@RequiredArgsConstructor
@SecurityRequirement(name = "Authorization")
public class BiAlertActionController {

    private final BiAlertActionService biAlertActionService;
    private final BiAlertActionMapper biAlertActionMapper;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取行动记录列表", description = "获取 BI 告警行动记录列表，支持分页和筛选")
    public ApiResponse<Map<String, Object>> getActionRecords(
            @Parameter(description = "页码", example = "1")
            @RequestParam(defaultValue = "1") Integer page,
            
            @Parameter(description = "每页数量", example = "20")
            @RequestParam(defaultValue = "20") Integer size,
            
            @Parameter(description = "告警日志 ID (可选)")
            @RequestParam(required = false) Long alertLogId,
            
            @Parameter(description = "行动类型 (可选): DEMOTE/FREEZE/REMOVE_PRODUCT")
            @RequestParam(required = false) String actionType,
            
            @Parameter(description = "目标类型 (可选): merchant/user/order")
            @RequestParam(required = false) String targetType,
            
            @Parameter(description = "是否已确认 (可选)")
            @RequestParam(required = false) Boolean isConfirmed,
            
            @Parameter(description = "是否已撤销 (可选)")
            @RequestParam(required = false) Boolean isUndone) {
        
        log.info("Request to get action records, page: {}, size: {}, alertLogId: {}, actionType: {}", 
            page, size, alertLogId, actionType);
        
        try {
            int offset = (page - 1) * size;
            
            com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<BiAlertAction> wrapper =
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<>();
            
            if (alertLogId != null) {
                wrapper.eq(BiAlertAction::getAlertLogId, alertLogId);
            }
            if (actionType != null && !actionType.isEmpty()) {
                wrapper.eq(BiAlertAction::getActionType, actionType);
            }
            if (targetType != null && !targetType.isEmpty()) {
                wrapper.eq(BiAlertAction::getTargetType, targetType);
            }
            if (isConfirmed != null) {
                wrapper.eq(BiAlertAction::getIsConfirmed, isConfirmed);
            }
            if (isUndone != null) {
                wrapper.eq(BiAlertAction::getIsUndone, isUndone);
            }
            
            wrapper.orderByDesc(BiAlertAction::getExecuteTime);
            
            long total = biAlertActionMapper.selectCount(wrapper);
            List<BiAlertAction> records = biAlertActionMapper.selectList(
                wrapper.last("LIMIT " + offset + "," + size)
            );
            
            List<BiAlertActionDTO> dtoList = new ArrayList<>();
            for (BiAlertAction record : records) {
                BiAlertActionDTO dto = convertToDTO(record);
                dtoList.add(dto);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("list", dtoList);
            result.put("total", total);
            result.put("page", page);
            result.put("size", size);
            result.put("totalPages", (total + size - 1) / size);
            
            log.info("Get action records success, total: {}", total);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("Error getting action records", e);
            return ApiResponse.error("获取行动记录失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取行动记录详情", description = "根据 ID 获取 BI 告警行动记录详情")
    public ApiResponse<BiAlertActionDTO> getActionDetail(
            @Parameter(description = "行动 ID", required = true)
            @PathVariable Long id) {
        
        log.info("Request to get action detail, id: {}", id);
        
        try {
            BiAlertAction action = biAlertActionMapper.selectById(id);
            if (action == null) {
                return ApiResponse.error("行动记录不存在");
            }
            
            BiAlertActionDTO dto = convertToDTO(action);
            log.info("Get action detail success");
            return ApiResponse.success(dto);
        } catch (Exception e) {
            log.error("Error getting action detail", e);
            return ApiResponse.error("获取行动记录详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "确认行动", description = "确认 BI 告警行动记录")
    public ApiResponse<String> confirmAction(
            @Parameter(description = "行动 ID", required = true)
            @PathVariable Long id,
            
            @Parameter(description = "确认人 ID", required = true)
            @RequestParam Long confirmedBy) {
        
        log.info("Request to confirm action, id: {}, confirmedBy: {}", id, confirmedBy);
        
        try {
            biAlertActionService.confirmAction(id, String.valueOf(confirmedBy));
            log.info("Confirm action success, id: {}", id);
            return ApiResponse.success("确认成功");
        } catch (IllegalArgumentException e) {
            log.error("Error confirming action: {}", e.getMessage());
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("Error confirming action", e);
            return ApiResponse.error("确认行动失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/undo")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "撤销行动", description = "撤销已执行的 BI 告警行动")
    public ApiResponse<String> undoAction(
            @Parameter(description = "行动 ID", required = true)
            @PathVariable Long id,
            
            @Parameter(description = "撤销原因", required = true)
            @RequestParam String reason) {
        
        log.info("Request to undo action, id: {}, reason: {}", id, reason);
        
        try {
            biAlertActionService.undoAction(id, reason);
            log.info("Undo action success, id: {}", id);
            return ApiResponse.success("撤销成功");
        } catch (IllegalArgumentException e) {
            log.error("Error undoing action: {}", e.getMessage());
            return ApiResponse.error(e.getMessage());
        } catch (Exception e) {
            log.error("Error undoing action", e);
            return ApiResponse.error("撤销行动失败：" + e.getMessage());
        }
    }

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取行动统计", description = "获取 BI 告警行动的统计数据")
    public ApiResponse<BiAlertActionStatsDTO> getActionStats(
            @Parameter(description = "开始日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String startDate,
            
            @Parameter(description = "结束日期，格式：yyyy-MM-dd")
            @RequestParam(required = false)
            @DateTimeFormat(pattern = "yyyy-MM-dd") String endDate) {
        
        log.info("Request to get action stats, startDate: {}, endDate: {}", startDate, endDate);
        
        try {
            if (startDate == null || startDate.isEmpty()) {
                startDate = LocalDate.now().withDayOfMonth(1).toString();
            }
            if (endDate == null || endDate.isEmpty()) {
                endDate = LocalDate.now().toString();
            }
            
            LocalDateTime startDateTime = LocalDate.parse(startDate).atStartOfDay();
            LocalDateTime endDateTime = LocalDate.parse(endDate).atTime(23, 59, 59);
            
            com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<BiAlertAction> wrapper =
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<>();
            wrapper.ge(BiAlertAction::getExecuteTime, startDateTime);
            wrapper.le(BiAlertAction::getExecuteTime, endDateTime);
            
            List<BiAlertAction> actions = biAlertActionMapper.selectList(wrapper);
            
            BiAlertActionStatsDTO stats = new BiAlertActionStatsDTO();
            stats.setTotalActions(actions.size());
            
            long confirmedCount = actions.stream().filter(a -> Boolean.TRUE.equals(a.getIsConfirmed())).count();
            long undoneCount = actions.stream().filter(a -> Boolean.TRUE.equals(a.getIsUndone())).count();
            long pendingCount = actions.stream().filter(a -> !Boolean.TRUE.equals(a.getIsConfirmed())).count();
            
            stats.setConfirmedActions((int) confirmedCount);
            stats.setUndoneActions((int) undoneCount);
            stats.setPendingActions((int) pendingCount);
            
            Map<String, Integer> actionsByType = new HashMap<>();
            Map<String, Integer> actionsByTargetType = new HashMap<>();
            
            for (BiAlertAction action : actions) {
                String actionType = action.getActionType() != null ? action.getActionType() : "UNKNOWN";
                String targetType = action.getTargetType() != null ? action.getTargetType() : "UNKNOWN";
                
                actionsByType.put(actionType, actionsByType.getOrDefault(actionType, 0) + 1);
                actionsByTargetType.put(targetType, actionsByTargetType.getOrDefault(targetType, 0) + 1);
            }
            
            stats.setActionsByType(actionsByType);
            stats.setActionsByTargetType(actionsByTargetType);
            
            List<BiAlertActionStatsDTO.ExecutorStat> executorStats = new ArrayList<>();
            Map<Long, BiAlertActionStatsDTO.ExecutorStat> executorMap = new HashMap<>();
            
            for (BiAlertAction action : actions) {
                Long rawExecutorId = action.getExecutorId();
                final Long executorId = rawExecutorId != null ? rawExecutorId : 0L;
                final String executorName = action.getExecutorName() != null ? action.getExecutorName() : "系统";
                
                BiAlertActionStatsDTO.ExecutorStat stat = executorMap.computeIfAbsent(executorId, k -> {
                    BiAlertActionStatsDTO.ExecutorStat es = new BiAlertActionStatsDTO.ExecutorStat();
                    es.setExecutorId(executorId);
                    es.setExecutorName(executorName);
                    es.setActionCount(0);
                    return es;
                });
                stat.setActionCount(stat.getActionCount() + 1);
            }
            
            executorStats.addAll(executorMap.values());
            executorStats.sort((a, b) -> b.getActionCount() - a.getActionCount());
            stats.setExecutorStats(executorStats);
            
            List<BiAlertAction> recentActions = actions.stream()
                .sorted(Comparator.comparing(BiAlertAction::getExecuteTime).reversed())
                .limit(10)
                .toList();
            
            List<BiAlertActionDTO> recentDTOs = new ArrayList<>();
            for (BiAlertAction action : recentActions) {
                recentDTOs.add(convertToDTO(action));
            }
            stats.setRecentActions(recentDTOs);
            
            log.info("Get action stats success, total: {}", stats.getTotalActions());
            return ApiResponse.success(stats);
        } catch (Exception e) {
            log.error("Error getting action stats", e);
            return ApiResponse.error("获取行动统计失败：" + e.getMessage());
        }
    }

    private BiAlertActionDTO convertToDTO(BiAlertAction action) {
        BiAlertActionDTO dto = new BiAlertActionDTO();
        dto.setId(action.getId());
        dto.setAlertLogId(action.getAlertLogId());
        dto.setAlertRuleId(action.getAlertRuleId());
        dto.setActionType(action.getActionType());
        dto.setTargetType(action.getTargetType());
        dto.setTargetId(action.getTargetId());
        dto.setBeforeStatus(action.getBeforeStatus());
        dto.setAfterStatus(action.getAfterStatus());
        dto.setActionParams(action.getActionParams());
        dto.setActionReason(action.getActionReason());
        dto.setExecutorId(action.getExecutorId());
        dto.setExecutorName(action.getExecutorName());
        dto.setExecuteTime(action.getExecuteTime());
        dto.setIsConfirmed(action.getIsConfirmed());
        dto.setConfirmerId(action.getConfirmerId());
        dto.setConfirmTime(action.getConfirmTime());
        dto.setIsUndone(action.getIsUndone());
        dto.setUndoerId(action.getUndoerId());
        dto.setUndoTime(action.getUndoTime());
        dto.setUndoReason(action.getUndoReason());
        dto.setRemark(action.getRemark());
        return dto;
    }
}
