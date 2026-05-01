package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.RiskRuleHitLogDTO;
import com.petshop.entity.RiskRuleHitLog;
import com.petshop.service.RiskRuleHitLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/risk/logs")
public class RiskRuleHitLogController {

    @Autowired
    private RiskRuleHitLogService riskRuleHitLogService;

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RiskRuleHitLogDTO>> getLogById(@PathVariable Integer id) {
        RiskRuleHitLogDTO dto = riskRuleHitLogService.getLogById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "日志不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLogs(
            @RequestParam(required = false) Integer ruleId,
            @RequestParam(required = false) String entityType,
            @RequestParam(required = false) Integer entityId,
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) Integer merchantId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        List<RiskRuleHitLogDTO> logs;
        
        if (ruleId != null) {
            logs = riskRuleHitLogService.getLogsByRuleId(ruleId);
        } else if (entityType != null && entityId != null) {
            logs = riskRuleHitLogService.getLogsByEntityTypeAndEntityId(entityType, entityId);
        } else if (userId != null) {
            logs = riskRuleHitLogService.getLogsByUserId(userId);
        } else if (merchantId != null) {
            logs = riskRuleHitLogService.getLogsByMerchantId(merchantId);
        } else if (startTime != null && endTime != null) {
            logs = riskRuleHitLogService.getLogsByTimeRange(startTime, endTime);
        } else {
            Page<RiskRuleHitLogDTO> pageResult = riskRuleHitLogService.getLogsByPage(page, size);
            Map<String, Object> response = new HashMap<>();
            response.put("records", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("size", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        }
        
        Map<String, Object> response = new HashMap<>();
        response.put("records", logs);
        response.put("total", logs.size());
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(
            @RequestParam(required = false) Integer ruleId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        Map<String, Object> stats = new HashMap<>();
        
        if (ruleId != null && startTime != null && endTime != null) {
            stats.put("count", riskRuleHitLogService.countByRuleIdAndTimeRange(ruleId, startTime, endTime));
        } else if (ruleId != null) {
            stats.put("count", riskRuleHitLogService.countByRuleId(ruleId));
        } else if (startTime != null && endTime != null) {
            stats.put("count", riskRuleHitLogService.countByTimeRange(startTime, endTime));
        } else {
            stats.put("count", 0);
        }
        
        return ResponseEntity.ok(ApiResponse.success(stats));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RiskRuleHitLogDTO>> createLog(
            @RequestBody RiskRuleHitLog hitLog) {
        try {
            RiskRuleHitLog savedLog = riskRuleHitLogService.createLog(hitLog);
            RiskRuleHitLogDTO dto = convertToDTO(savedLog);
            return ResponseEntity.ok(ApiResponse.success("创建成功", dto));
        } catch (Exception e) {
            log.error("创建日志失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
    }

    private RiskRuleHitLogDTO convertToDTO(RiskRuleHitLog hitLog) {
        RiskRuleHitLogDTO dto = new RiskRuleHitLogDTO();
        dto.setId(hitLog.getId());
        dto.setRuleId(hitLog.getRuleId());
        dto.setRuleCode(hitLog.getRuleCode());
        dto.setRuleName(hitLog.getRuleName());
        dto.setEntityType(hitLog.getEntityType());
        dto.setEntityId(hitLog.getEntityId());
        dto.setUserId(hitLog.getUserId());
        dto.setMerchantId(hitLog.getMerchantId());
        dto.setHitValue(hitLog.getHitValue());
        dto.setThresholdValue(hitLog.getThresholdValue());
        dto.setActionTaken(hitLog.getActionTaken());
        dto.setHitContext(hitLog.getHitContext());
        dto.setHitTime(hitLog.getHitTime());
        return dto;
    }
}
