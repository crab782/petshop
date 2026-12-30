package com.petshop.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.exception.ExceptionRule;
import com.petshop.service.ExceptionRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 异常规则管理控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/exception/rule")
@Tag(name = "异常规则管理", description = "异常处理规则配置相关接口")
public class ExceptionRuleController {
    
    @Autowired
    private ExceptionRuleService ruleService;
    
    /**
     * 创建规则
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "创建异常规则")
    public ApiResponse<ExceptionRule> create(@RequestBody ExceptionRule rule) {
        log.info("创建异常规则：{}", rule.getRuleName());
        
        ExceptionRule created = ruleService.createRule(rule);
        return ApiResponse.success(created);
    }
    
    /**
     * 更新规则
     */
    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "更新异常规则")
    public ApiResponse<Boolean> update(@RequestBody ExceptionRule rule) {
        log.info("更新异常规则：{}", rule.getRuleNo());
        
        boolean success = ruleService.updateRule(rule);
        return success ? ApiResponse.success(true) : ApiResponse.error("更新失败");
    }
    
    /**
     * 删除规则
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "删除异常规则")
    public ApiResponse<Boolean> delete(@PathVariable Long id) {
        log.info("删除异常规则：id={}", id);
        
        boolean success = ruleService.deleteRule(id);
        return success ? ApiResponse.success(true) : ApiResponse.error("删除失败");
    }
    
    /**
     * 获取规则详情
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "获取规则详情")
    public ApiResponse<ExceptionRule> getDetail(@PathVariable Long id) {
        log.info("获取规则详情：id={}", id);
        
        ExceptionRule rule = ruleService.getById(id);
        return ApiResponse.success(rule);
    }
    
    /**
     * 查询规则列表
     */
    @GetMapping("/list")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "查询规则列表")
    public ApiResponse<List<ExceptionRule>> list(
            @Parameter(description = "规则状态") @RequestParam(required = false) String status,
            @Parameter(description = "规则类型") @RequestParam(required = false) String ruleType,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword
    ) {
        log.info("查询规则列表");
        LambdaQueryWrapper<ExceptionRule> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(status)) {
            wrapper.eq(ExceptionRule::getRuleStatus, status.trim().toUpperCase());
        }
        if (StringUtils.hasText(ruleType)) {
            wrapper.eq(ExceptionRule::getRuleType, ruleType.trim().toUpperCase());
        }
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(ExceptionRule::getRuleName, kw)
                    .or().like(ExceptionRule::getRuleNo, kw));
        }
        wrapper.orderByAsc(ExceptionRule::getPriority).orderByDesc(ExceptionRule::getUpdateTime);
        return ApiResponse.success(ruleService.list(wrapper));
    }
    
    /**
     * 获取启用的规则
     */
    @GetMapping("/active")
    @Operation(summary = "获取启用的规则")
    public ApiResponse<List<ExceptionRule>> getActiveRules() {
        log.info("获取启用的规则");
        
        List<ExceptionRule> list = ruleService.getActiveRules();
        return ApiResponse.success(list);
    }
    
    /**
     * 获取规则版本历史
     */
    @GetMapping("/{id}/versions")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "获取规则版本历史")
    public ApiResponse<List<ExceptionRule>> getVersions(@PathVariable Long id) {
        log.info("获取规则版本历史：id={}", id);
        
        ExceptionRule rule = ruleService.getById(id);
        if (rule == null) {
            return ApiResponse.error("规则不存在");
        }
        
        List<ExceptionRule> versions = ruleService.getRuleVersions(rule.getRuleName());
        return ApiResponse.success(versions);
    }
    
    /**
     * 升级规则版本
     */
    @PostMapping("/{id}/upgrade")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "升级规则版本")
    public ApiResponse<ExceptionRule> upgradeVersion(@PathVariable Long id) {
        log.info("升级规则版本：id={}", id);
        
        ExceptionRule newRule = ruleService.upgradeRuleVersion(id);
        return ApiResponse.success(newRule);
    }
    
    /**
     * 获取规则统计信息
     */
    @GetMapping("/{id}/statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "获取规则统计信息")
    public ApiResponse<Map<String, Object>> getStatistics(@PathVariable Long id) {
        log.info("获取规则统计信息：id={}", id);
        
        Map<String, Object> stats = ruleService.getRuleStatistics(id);
        return ApiResponse.success(stats);
    }
    
    /**
     * 获取规则执行排名
     */
    @GetMapping("/ranking")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "获取规则执行排名")
    public ApiResponse<List<Map<String, Object>>> getRanking(
            @Parameter(description = "数量限制") @RequestParam(defaultValue = "10") Integer limit
    ) {
        log.info("获取规则执行排名");
        
        List<Map<String, Object>> ranking = ruleService.getRuleExecutionRanking(limit);
        return ApiResponse.success(ranking);
    }
}
