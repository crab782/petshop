package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.RuleEngineExecuteRequest;
import com.petshop.dto.RuleEngineResult;
import com.petshop.service.RuleEngineService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/risk/engine")
public class RuleEngineController {

    @Autowired
    private RuleEngineService ruleEngineService;

    @PostMapping("/execute")
    public ResponseEntity<ApiResponse<Map<String, Object>>> executeRule(
            @RequestBody RuleEngineExecuteRequest request) {
        try {
            RuleEngineResult result = ruleEngineService.execute(request);
            
            Map<String, Object> response = new HashMap<>();
            if (result != null) {
                response.put("triggered", true);
                response.put("result", result);
                response.put("message", String.format("规则 [%s] 被触发，执行动作：%s", 
                        result.getRuleName(), result.getActionType()));
            } else {
                response.put("triggered", false);
                response.put("message", "未触发任何规则");
            }
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            log.error("规则引擎执行失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));
        }
    }

    @PostMapping("/execute-all")
    public ResponseEntity<ApiResponse<Map<String, Object>>> executeAllRules(
            @RequestBody RuleEngineExecuteRequest request) {
        try {
            List<RuleEngineResult> results = ruleEngineService.executeAll(request);
            
            Map<String, Object> response = new HashMap<>();
            response.put("triggered", !results.isEmpty());
            response.put("triggeredCount", results.size());
            response.put("results", results);
            
            if (!results.isEmpty()) {
                response.put("message", String.format("共触发 %d 条规则", results.size()));
            } else {
                response.put("message", "未触发任何规则");
            }
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            log.error("规则引擎批量执行失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "执行失败：" + e.getMessage()));
        }
    }

    @PostMapping("/evaluate")
    public ResponseEntity<ApiResponse<Boolean>> evaluateExpression(
            @RequestParam String expression,
            @RequestBody Object context) {
        try {
            boolean result = ruleEngineService.evaluateExpression(expression, context);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            log.error("表达式评估失败", e);
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "评估失败：" + e.getMessage()));
        }
    }
}
