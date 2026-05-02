package com.petshop.controller.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.RiskRuleConfigDTO;
import com.petshop.dto.RiskRuleCreateRequest;
import com.petshop.dto.RiskRuleUpdateRequest;
import com.petshop.service.RiskRuleConfigService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/risk/rules")
public class RiskRuleConfigController {

    @Autowired
    private RiskRuleConfigService riskRuleConfigService;

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<RiskRuleConfigDTO>> getRuleById(@PathVariable Integer id) {
        RiskRuleConfigDTO dto = riskRuleConfigService.getRuleById(id);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "规则不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success("规则不存在", dto));
    }

    @GetMapping("/code/{ruleCode}")
    public ResponseEntity<ApiResponse<RiskRuleConfigDTO>> getRuleByCode(@PathVariable String ruleCode) {
        RiskRuleConfigDTO dto = riskRuleConfigService.getRuleByCode(ruleCode);
        if (dto == null) {
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404));
        }
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RiskRuleConfigDTO>>> getAllRules(
            @RequestParam(required = false) String ruleType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        List<RiskRuleConfigDTO> rules;
        if (ruleType != null && !ruleType.isEmpty()) {
            rules = riskRuleConfigService.getRulesByType(ruleType);
            return ResponseEntity.ok(ApiResponse.success(rules));
        } else {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<RiskRuleConfigDTO> pageResult = riskRuleConfigService.getRulesByPage(page, size);
            Map<String, Object> response = new HashMap<>();
            response.put("records", pageResult.getRecords());
            response.put("total", pageResult.getTotal());
            response.put("page", pageResult.getCurrent());
            response.put("size", pageResult.getSize());
            return ResponseEntity.ok(ApiResponse.success(response));
        }
    }

    @GetMapping("/enabled")
    public ResponseEntity<ApiResponse<List<RiskRuleConfigDTO>>> getEnabledRules() {
        List<RiskRuleConfigDTO> rules = riskRuleConfigService.getEnabledRules();
        return ResponseEntity.ok(ApiResponse.success(rules));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RiskRuleConfigDTO>> createRule(
            @RequestBody RiskRuleCreateRequest request,
            @RequestHeader(value = "X-Operator-Id", required = false) Integer operatorId) {
        try {
            if (operatorId == null) {
                operatorId = 1;
            }
            RiskRuleConfigDTO dto = riskRuleConfigService.createRule(request, operatorId);
            return ResponseEntity.ok(ApiResponse.success("创建成功", dto));
        } catch (Exception e) {
            log.error("创建规则失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建失败：" + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<RiskRuleConfigDTO>> updateRule(
            @PathVariable Integer id,
            @RequestBody RiskRuleUpdateRequest request,
            @RequestHeader(value = "X-Operator-Id", required = false) Integer operatorId) {
        try {
            if (operatorId == null) {
                operatorId = 1;
            }
            RiskRuleConfigDTO dto = riskRuleConfigService.updateRule(id, request, operatorId);
            return ResponseEntity.ok(ApiResponse.success("更新成功", dto));
        } catch (Exception e) {
            log.error("更新规则失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "更新失败：" + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Boolean>> deleteRule(@PathVariable Integer id) {
        try {
            boolean result = riskRuleConfigService.deleteRule(id);
            return ResponseEntity.ok(ApiResponse.success("删除成功", result));
        } catch (Exception e) {
            log.error("删除规则失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "删除失败：" + e.getMessage()));
        }
    }

    @PutMapping("/{id}/enable")
    public ResponseEntity<ApiResponse<Boolean>> enableRule(@PathVariable Integer id) {
        boolean result = riskRuleConfigService.enableRule(id);
        return ResponseEntity.ok(ApiResponse.success(result ? "启用成功" : "启用失败", result));
    }

    @PutMapping("/{id}/disable")
    public ResponseEntity<ApiResponse<Boolean>> disableRule(@PathVariable Integer id) {
        boolean result = riskRuleConfigService.disableRule(id);
        return ResponseEntity.ok(ApiResponse.success(result ? "禁用成功" : "禁用失败", result));
    }

    @PutMapping("/{id}/version")
    public ResponseEntity<ApiResponse<Boolean>> incrementVersion(@PathVariable Integer id) {
        boolean result = riskRuleConfigService.incrementRuleVersion(id);
        return ResponseEntity.ok(ApiResponse.success(result ? "版本升级成功" : "版本升级失败", result));
    }
}
