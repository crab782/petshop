package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiAlertActionDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.bi.BiAlertAction;
import com.petshop.service.bi.BiAlertActionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * BI 预警处置接口
 */
@Tag(name = "BI 预警处置管理", description = "BI 决策支持 - 预警处置接口")
@RestController
@RequestMapping("/api/admin/bi/alert-actions")
@RequiredArgsConstructor
public class BiAlertActionController {

    private final BiAlertActionService biAlertActionService;

    @Operation(summary = "获取处置记录列表", description = "分页获取预警处置记录列表")
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Page<BiAlertActionDTO>> getAlertActions(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer current,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "行动类型") @RequestParam(required = false) String actionType,
            @Parameter(description = "目标类型") @RequestParam(required = false) String targetType,
            @Parameter(description = "是否已确认") @RequestParam(required = false) Boolean isConfirmed,
            @Parameter(description = "是否已撤销") @RequestParam(required = false) Boolean isUndone) {
        Page<BiAlertActionDTO> page = new Page<>(current, size);
        
        List<BiAlertActionDTO> actions = biAlertActionService.getAllActions()
            .stream()
            .skip((long) (current - 1) * size)
            .limit(size)
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        
        page.setRecords(actions);
        page.setTotal(biAlertActionService.getAllActions().size());
        
        return ApiResponse.success(page);
    }

    @Operation(summary = "获取处置记录详情", description = "根据 ID 获取处置记录详情")
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiAlertActionDTO> getAlertAction(
            @Parameter(description = "处置记录 ID", required = true) @PathVariable Long id) {
        BiAlertAction action = biAlertActionService.getActionById(id);
        if (action == null) {
            return ApiResponse.error(404, "处置记录不存在");
        }
        return ApiResponse.success(convertToDTO(action));
    }

    @Operation(summary = "确认处置", description = "确认预警处置操作")
    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> confirmAction(
            @Parameter(description = "处置记录 ID", required = true) @PathVariable Long id,
            @Parameter(description = "确认备注") @RequestParam(required = false) String remark) {
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        biAlertActionService.confirmAction(id, currentUsername);
        return ApiResponse.success("处置已确认", null);
    }

    @Operation(summary = "撤销处置", description = "撤销已执行的预警处置操作")
    @PostMapping("/{id}/undo")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> undoAction(
            @Parameter(description = "处置记录 ID", required = true) @PathVariable Long id,
            @Parameter(description = "撤销原因", required = true) @RequestParam String reason) {
        biAlertActionService.undoAction(id, reason);
        return ApiResponse.success("处置已撤销", null);
    }

    @Operation(summary = "执行处置行动", description = "执行预警处置行动")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<BiAlertActionDTO> executeAction(
            @Parameter(description = "告警日志 ID", required = true) @RequestParam Long alertId,
            @Parameter(description = "行动类型 (demote/restore/limit/suspend)", required = true) 
            @RequestParam String actionType,
            @Parameter(description = "目标类型 (merchant/user/order)", required = true) 
            @RequestParam String targetType,
            @Parameter(description = "目标 ID", required = true) 
            @RequestParam Long targetId) {
        BiAlertAction action = biAlertActionService.executeAction(alertId, actionType, targetType, targetId);
        return ApiResponse.success("处置行动执行成功", convertToDTO(action));
    }

    @Operation(summary = "降权处置", description = "对商家进行降权处置")
    @PostMapping("/demote")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> demoteMerchant(
            @Parameter(description = "商家 ID", required = true) @RequestParam Long merchantId,
            @Parameter(description = "降权比例 (0-1)", required = true) @RequestParam BigDecimal demoteRate) {
        biAlertActionService.demoteMerchant(merchantId, demoteRate);
        return ApiResponse.success("商家降权成功", null);
    }

    @Operation(summary = "冻结商家", description = "冻结商家账号")
    @PostMapping("/freeze")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> freezeMerchant(
            @Parameter(description = "商家 ID", required = true) @RequestParam Long merchantId,
            @Parameter(description = "冻结原因", required = true) @RequestParam String reason) {
        biAlertActionService.freezeMerchant(merchantId, reason);
        return ApiResponse.success("商家已冻结", null);
    }

    @Operation(summary = "下架商品", description = "下架违规商品")
    @PostMapping("/remove-product")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> removeProduct(
            @Parameter(description = "商品 ID", required = true) @RequestParam Long productId) {
        biAlertActionService.removeProduct(productId);
        return ApiResponse.success("商品已下架", null);
    }

    @Operation(summary = "获取处置统计", description = "获取处置记录统计数据")
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getActionStats(
            @Parameter(description = "开始日期 (yyyy-MM-dd)") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期 (yyyy-MM-dd)") @RequestParam(required = false) String endDate) {
        Map<String, Object> stats = new HashMap<>();
        
        List<BiAlertAction> allActions = biAlertActionService.getAllActions();
        
        stats.put("total", allActions.size());
        stats.put("confirmed", allActions.stream().filter(BiAlertAction::getIsConfirmed).count());
        stats.put("unconfirmed", allActions.stream().filter(a -> !a.getIsConfirmed()).count());
        stats.put("undone", allActions.stream().filter(BiAlertAction::getIsUndone).count());
        
        stats.put("demote", allActions.stream().filter(a -> "demote".equals(a.getActionType())).count());
        stats.put("restore", allActions.stream().filter(a -> "restore".equals(a.getActionType())).count());
        stats.put("limit", allActions.stream().filter(a -> "limit".equals(a.getActionType())).count());
        stats.put("suspend", allActions.stream().filter(a -> "suspend".equals(a.getActionType())).count());
        
        return ApiResponse.success(stats);
    }

    /**
     * 将实体转换为 DTO
     */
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

    /**
     * 获取所有处置记录（用于分页）
     */
    public List<BiAlertAction> getAllActions() {
        return biAlertActionService.getAllActions();
    }
}
