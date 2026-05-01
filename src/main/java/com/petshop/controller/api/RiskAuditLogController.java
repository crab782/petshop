package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.RiskAuditLogDTO;
import com.petshop.entity.RiskAuditLog;
import com.petshop.service.RiskAuditLogService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/risk/audit-logs")
public class RiskAuditLogController {

    @Autowired
    private RiskAuditLogService riskAuditLogService;

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RiskAuditLogDTO>> getLogById(@PathVariable Integer id) {
        RiskAuditLogDTO dto = riskAuditLogService.getLogById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "日志不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getLogs(
            @RequestParam(required = false) String contentType,
            @RequestParam(required = false) Integer contentId,
            @RequestParam(required = false) Integer operatorId,
            @RequestParam(required = false) String operatorType,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        try {
            List<RiskAuditLogDTO> logs;
            
            if (contentType != null && contentId != null) {
                logs = riskAuditLogService.getLogsByEntityTypeAndEntityId(contentType, contentId);
            } else if (contentType != null && startTime != null && endTime != null) {
                logs = riskAuditLogService.getLogsByContentTypeAndTimeRange(contentType, startTime, endTime);
            } else if (contentType != null) {
                logs = riskAuditLogService.getLogsByContentType(contentType);
            } else if (contentId != null) {
                logs = riskAuditLogService.getLogsByContentId(contentId);
            } else if (operatorId != null) {
                logs = riskAuditLogService.getLogsByOperatorId(operatorId);
            } else if (operatorType != null) {
                logs = riskAuditLogService.getLogsByOperatorType(operatorType);
            } else if (action != null) {
                logs = riskAuditLogService.getLogsByAction(action);
            } else if (startTime != null && endTime != null) {
                logs = riskAuditLogService.getLogsByTimeRange(startTime, endTime);
            } else {
                Page<RiskAuditLogDTO> pageResult = riskAuditLogService.getLogsByPage(page, size);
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
        } catch (Exception e) {
            log.error("查询风控审计日志失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "查询失败：" + e.getMessage()));
        }
    }

    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(
            @RequestParam(required = false) String contentType,
            @RequestParam(required = false) String action,
            @RequestParam(required = false) Integer operatorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        try {
            Map<String, Object> stats = new HashMap<>();
            
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }
            
            if (contentType != null) {
                stats.put("count", riskAuditLogService.countByContentTypeAndTimeRange(contentType, startTime, endTime));
            } else {
                stats.put("count", riskAuditLogService.countByTimeRange(startTime, endTime));
            }
            
            stats.put("startTime", startTime);
            stats.put("endTime", endTime);
            
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            log.error("获取统计信息失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计信息失败：" + e.getMessage()));
        }
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }
            
            Map<String, Object> dashboard = riskAuditLogService.getDashboardStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(dashboard));
        } catch (Exception e) {
            log.error("获取仪表板数据失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取仪表板数据失败：" + e.getMessage()));
        }
    }

    @GetMapping("/stats/action")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getActionStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }
            
            Map<String, Object> stats = riskAuditLogService.getActionStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            log.error("获取操作类型统计失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/stats/content-type")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getContentTypeStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }
            
            Map<String, Object> stats = riskAuditLogService.getContentTypeStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            log.error("获取内容类型统计失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/stats/operator-type")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getOperatorTypeStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }
            
            Map<String, Object> stats = riskAuditLogService.getOperatorTypeStatistics(startTime, endTime);
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            log.error("获取操作人类型统计失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取统计失败：" + e.getMessage()));
        }
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportToExcel(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime) {
        
        try {
            if (startTime == null) {
                startTime = LocalDateTime.now().minusDays(30);
            }
            if (endTime == null) {
                endTime = LocalDateTime.now();
            }
            
            byte[] excelData = riskAuditLogService.exportToExcel(startTime, endTime);
            
            String fileName = "风控审计日志_" + 
                startTime.format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd")) + "_" +
                endTime.format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd")) + ".xlsx";
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.setContentDispositionFormData("attachment", new String(fileName.getBytes("UTF-8"), "ISO-8859-1"));
            
            return ResponseEntity.status(HttpStatus.OK)
                    .headers(headers)
                    .body(excelData);
        } catch (Exception e) {
            log.error("导出 Excel 失败", e);
            return ResponseEntity.status(500).body(null);
        }
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RiskAuditLogDTO>> createLog(
            @RequestBody RiskAuditLog auditLog) {
        try {
            RiskAuditLog savedLog = riskAuditLogService.createLog(auditLog);
            RiskAuditLogDTO dto = convertToDTO(savedLog);
            return ResponseEntity.ok(ApiResponse.success("创建成功", dto));
        } catch (Exception e) {
            log.error("创建日志失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/expired")
    public ResponseEntity<ApiResponse<Integer>> deleteExpiredLogs(
            @RequestParam(defaultValue = "730") int days) {
        try {
            LocalDateTime expiryDate = LocalDateTime.now().minusDays(days);
            int deletedCount = riskAuditLogService.deleteExpiredLogs(expiryDate);
            return ResponseEntity.ok(ApiResponse.success("清理完成", deletedCount));
        } catch (Exception e) {
            log.error("清理过期日志失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "清理失败：" + e.getMessage()));
        }
    }

    private RiskAuditLogDTO convertToDTO(RiskAuditLog auditLog) {
        RiskAuditLogDTO dto = new RiskAuditLogDTO();
        dto.setId(auditLog.getId());
        dto.setContentType(auditLog.getContentType());
        dto.setContentId(auditLog.getContentId());
        dto.setAction(auditLog.getAction());
        dto.setOperatorId(auditLog.getOperatorId());
        dto.setOperatorType(auditLog.getOperatorType());
        dto.setReason(auditLog.getReason());
        dto.setDetails(auditLog.getDetails());
        dto.setCreatedAt(auditLog.getCreatedAt());
        return dto;
    }
}
