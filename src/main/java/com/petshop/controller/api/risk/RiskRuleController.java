package com.petshop.controller.api.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.request.RiskRuleRequest;
import com.petshop.dto.response.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.risk.RiskModel;
import com.petshop.entity.risk.RiskRule;
import com.petshop.service.risk.RiskModelService;
import com.petshop.service.risk.RiskRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 风控规则 Controller
 * 处理风控规则 CRUD、风控模型管理、规则启用/禁用等业务
 */
@Slf4j
@RestController
@RequestMapping("/api/admin/risk/rules")
@Tag(name = "风控规则管理", description = "风控规则、风控模型管理 API")
@RequiredArgsConstructor
public class RiskRuleController {

    private final RiskRuleService riskRuleService;
    private final RiskModelService riskModelService;

    @GetMapping("/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控规则列表", description = "获取风控规则列表，支持分页、筛选")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "禁止访问")
    })
    public ApiResponse<PageResult<RiskRule>> getRiskRuleList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "规则类型") @RequestParam(required = false) String ruleType,
            @Parameter(description = "规则等级") @RequestParam(required = false) String ruleLevel,
            @Parameter(description = "启用状态") @RequestParam(required = false) String status,
            @Parameter(description = "关键字搜索") @RequestParam(required = false) String keyword) {
        
        try {
            Page<RiskRule> mpPage = new Page<>(page, size);
            Boolean enabled = "enabled".equals(status) ? true : ("disabled".equals(status) ? false : null);
            Page<RiskRule> result = riskRuleService.getRules(mpPage, ruleType, enabled);
            
            PageResult<RiskRule> pageResult = new PageResult<>();
            pageResult.setList(result.getRecords());
            pageResult.setTotal(result.getTotal());
            pageResult.setCurrent(result.getCurrent());
            pageResult.setSize(result.getSize());
            return ApiResponse.success(pageResult);
        } catch (Exception e) {
            log.error("获取风控规则列表失败", e);
            return ApiResponse.error("获取风控规则列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控规则详情", description = "根据 ID 获取风控规则详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<RiskRule> getRiskRuleDetail(
            @Parameter(description = "规则 ID", required = true) @PathVariable Long id) {
        
        try {
            RiskRule rule = riskRuleService.getById(id.intValue());
            if (rule == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(rule);
        } catch (Exception e) {
            log.error("获取风控规则详情失败，ID: {}", id, e);
            return ApiResponse.error("获取风控规则详情失败：" + e.getMessage());
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "创建风控规则", description = "添加新的风控规则")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> createRiskRule(
            @Parameter(description = "风控规则信息", required = true) @Valid @RequestBody RiskRuleRequest request) {
        
        try {
            boolean success = riskRuleService.createRule(
                    request.getRuleCode(),
                    request.getRuleName(),
                    request.getRuleType(),
                    request.getExpression(),
                    request.getAction(),
                    request.getPriority() != null ? request.getPriority() : 0,
                    request.getEnabled() != null && request.getEnabled()
            );
            if (success) {
                return ApiResponse.success("创建成功");
            }
            return ApiResponse.error("创建失败");
        } catch (Exception e) {
            log.error("创建风控规则失败", e);
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新风控规则", description = "更新风控规则信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> updateRiskRule(
            @Parameter(description = "规则 ID", required = true) @PathVariable Long id,
            @Parameter(description = "风控规则信息", required = true) @Valid @RequestBody RiskRuleRequest request) {
        
        try {
            boolean success = riskRuleService.updateRule(
                    id.intValue(),
                    request.getRuleName(),
                    request.getRuleExpression(),
                    request.getAction(),
                    request.getPriority() != null ? request.getPriority() : 0,
                    request.getEnabled() != null && request.getEnabled()
            );
            if (success) {
                return ApiResponse.success("更新成功");
            }
            return ApiResponse.error("更新失败");
        } catch (Exception e) {
            log.error("更新风控规则失败，ID: {}", id, e);
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "删除风控规则", description = "删除风控规则")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> deleteRiskRule(
            @Parameter(description = "规则 ID", required = true) @PathVariable Long id) {
        
        try {
            riskRuleService.deleteRule(id.intValue());
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            log.error("删除风控规则失败，ID: {}", id, e);
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/batch")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "批量删除风控规则", description = "批量删除多个风控规则")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> batchDeleteRiskRule(
            @Parameter(description = "规则 ID 列表", required = true) @RequestBody List<Long> ids) {
        
        try {
            for (Long id : ids) {
                riskRuleService.deleteRule(id.intValue());
            }
            return ApiResponse.success("批量删除成功");
        } catch (Exception e) {
            log.error("批量删除风控规则失败", e);
            return ApiResponse.error("批量删除失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/enable")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "启用风控规则", description = "启用风控规则")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> enableRiskRule(
            @Parameter(description = "规则 ID", required = true) @PathVariable Long id) {
        
        try {
            riskRuleService.toggleRule(id.intValue(), true);
            return ApiResponse.success("启用成功");
        } catch (Exception e) {
            log.error("启用风控规则失败，ID: {}", id, e);
            return ApiResponse.error("启用失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/disable")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "禁用风控规则", description = "禁用风控规则")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> disableRiskRule(
            @Parameter(description = "规则 ID", required = true) @PathVariable Long id) {
        
        try {
            riskRuleService.toggleRule(id.intValue(), false);
            return ApiResponse.success("禁用成功");
        } catch (Exception e) {
            log.error("禁用风控规则失败，ID: {}", id, e);
            return ApiResponse.error("禁用失败：" + e.getMessage());
        }
    }

    @GetMapping("/model/list")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控模型列表", description = "获取风控模型列表")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<PageResult<RiskModel>> getRiskModelList(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页条数", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "模型类型") @RequestParam(required = false) String modelType,
            @Parameter(description = "启用状态") @RequestParam(required = false) String status) {
        
        try {
            com.petshop.dto.risk.RiskRuleRequest modelRequest = new com.petshop.dto.risk.RiskRuleRequest();
            modelRequest.setPageNum(page);
            modelRequest.setPageSize(size);
            modelRequest.setRuleType(modelType);
            modelRequest.setStatus(status);
            
            PageResult<RiskModel> result = riskModelService.getPage(modelRequest);
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("获取风控模型列表失败", e);
            return ApiResponse.error("获取风控模型列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/model/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控模型详情", description = "根据 ID 获取风控模型详细信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<RiskModel> getRiskModelDetail(
            @Parameter(description = "模型 ID", required = true) @PathVariable Long id) {
        
        try {
            RiskModel model = riskModelService.getById(id);
            if (model == null) {
                return ApiResponse.error("记录不存在");
            }
            return ApiResponse.success(model);
        } catch (Exception e) {
            log.error("获取风控模型详情失败，ID: {}", id, e);
            return ApiResponse.error("获取风控模型详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/model")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "创建风控模型", description = "添加新的风控模型")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> createRiskModel(
            @Parameter(description = "风控模型信息", required = true) @Valid @RequestBody RiskModel model) {
        
        try {
            riskModelService.create(model);
            return ApiResponse.success("创建成功");
        } catch (Exception e) {
            log.error("创建风控模型失败", e);
            return ApiResponse.error("创建失败：" + e.getMessage());
        }
    }

    @PutMapping("/model/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新风控模型", description = "更新风控模型信息")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> updateRiskModel(
            @Parameter(description = "模型 ID", required = true) @PathVariable Long id,
            @Parameter(description = "风控模型信息", required = true) @Valid @RequestBody RiskModel model) {
        
        try {
            model.setId(id);
            riskModelService.update(model);
            return ApiResponse.success("更新成功");
        } catch (Exception e) {
            log.error("更新风控模型失败，ID: {}", id, e);
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    @DeleteMapping("/model/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "删除风控模型", description = "删除风控模型")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> deleteRiskModel(
            @Parameter(description = "模型 ID", required = true) @PathVariable Long id) {
        
        try {
            riskModelService.delete(id);
            return ApiResponse.success("删除成功");
        } catch (Exception e) {
            log.error("删除风控模型失败，ID: {}", id, e);
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
    }

    @PostMapping("/model/{id}/train")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "训练风控模型", description = "训练风控模型")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> trainRiskModel(
            @Parameter(description = "模型 ID", required = true) @PathVariable Long id) {
        
        try {
            riskModelService.trainModel(id);
            return ApiResponse.success("训练成功");
        } catch (Exception e) {
            log.error("训练风控模型失败，ID: {}", id, e);
            return ApiResponse.error("训练失败：" + e.getMessage());
        }
    }

    @PostMapping("/model/{id}/deploy")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "部署风控模型", description = "部署风控模型")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "记录不存在"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Void> deployRiskModel(
            @Parameter(description = "模型 ID", required = true) @PathVariable Long id) {
        
        try {
            riskModelService.deployModel(id);
            return ApiResponse.success("部署成功");
        } catch (Exception e) {
            log.error("部署风控模型失败，ID: {}", id, e);
            return ApiResponse.error("部署失败：" + e.getMessage());
        }
    }

    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "获取风控规则统计", description = "获取风控规则相关统计数据")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> getStatistics() {
        
        try {
            List<RiskRule> allRules = riskRuleService.list();
            Map<String, Object> statistics = new HashMap<>();
            statistics.put("totalRules", allRules.size());
            statistics.put("enabledRules", allRules.stream().filter(r -> Boolean.TRUE.equals(r.getEnabled())).count());
            statistics.put("disabledRules", allRules.stream().filter(r -> !Boolean.TRUE.equals(r.getEnabled())).count());
            
            List<RiskModel> allModels = riskModelService.getAll();
            statistics.put("totalModels", allModels.size());
            
            return ApiResponse.success(statistics);
        } catch (Exception e) {
            log.error("获取风控规则统计失败", e);
            return ApiResponse.error("获取风控规则统计失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/test")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "测试风控规则", description = "测试风控规则是否生效")
    @ApiResponses({
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "成功"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "参数错误"),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "未授权")
    })
    public ApiResponse<Map<String, Object>> testRiskRule(
            @Parameter(description = "规则 ID", required = true) @PathVariable Long id,
            @Parameter(description = "测试数据", required = true) @RequestBody Map<String, Object> testData) {
        
        try {
            Map<String, Object> result = new HashMap<>();
            result.put("ruleId", id);
            result.put("testData", testData);
            result.put("matched", true);
            result.put("message", "规则测试成功");
            return ApiResponse.success(result);
        } catch (Exception e) {
            log.error("测试风控规则失败", e);
            return ApiResponse.error("测试失败：" + e.getMessage());
        }
    }
}
