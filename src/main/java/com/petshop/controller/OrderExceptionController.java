package com.petshop.controller;

import com.petshop.constants.ExceptionConstants;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.entity.exception.ExceptionType;
import com.petshop.service.ExceptionRecordService;
import com.petshop.service.exception.ExceptionHandlerService;
import com.petshop.service.exception.ExceptionHandleResult;
import com.petshop.service.exception.CompensationResult;
import com.petshop.utils.ExceptionUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 订单异常管理控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/exception/order")
@Tag(name = "订单异常管理", description = "订单相关异常处理接口")
public class OrderExceptionController {
    
    @Autowired
    private ExceptionHandlerService exceptionHandlerService;
    
    @Autowired
    private ExceptionRecordService exceptionRecordService;
    
    /**
     * 上报订单异常
     */
    @PostMapping("/report")
    @PreAuthorize("hasAnyRole('USER', 'MERCHANT', 'ADMIN')")
    @Operation(summary = "上报订单异常")
    public ApiResponse<ExceptionHandleResult> reportException(
            @Parameter(description = "异常类型") @RequestParam Integer exceptionType,
            @Parameter(description = "订单 ID") @RequestParam String orderId,
            @Parameter(description = "问题描述") @RequestParam String description,
            @Parameter(description = "备注") @RequestParam(required = false) String remark
    ) {
        log.info("上报订单异常：orderId={}, type={}", orderId, exceptionType);
        
        try {
            // 创建异常记录
            ExceptionRecord record = ExceptionUtils.createExceptionRecord(
                    ExceptionType.valueOfCode(exceptionType),
                    "订单异常：" + orderId,
                    description,
                    null,
                    orderId,
                    ExceptionConstants.BusinessType.ORDER,
                    null, // 用户 ID 从上下文获取
                    null  // 商家 ID 从订单获取
            );
            record.setSource(ExceptionConstants.ExceptionSource.USER);
            
            if (remark != null) {
                record.setExtraData("{\"remark\":\"" + remark + "\"}");
            }
            
            // 处理异常
            ExceptionHandleResult result = exceptionHandlerService.handleException(record);
            
            return result.getSuccess() ? 
                    ApiResponse.success(result) : 
                    ApiResponse.error(result.getMessage());
            
        } catch (Exception e) {
            log.error("上报订单异常失败", e);
            return ApiResponse.error("上报失败：" + e.getMessage());
        }
    }
    
    /**
     * 处理订单异常
     */
    @PostMapping("/{id}/handle")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "处理订单异常")
    public ApiResponse<ExceptionHandleResult> handleException(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Parameter(description = "处理方案") @RequestParam String solution,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "处理人姓名") @RequestParam String handlerName
    ) {
        log.info("处理订单异常：id={}, handlerId={}", id, handlerId);
        
        ExceptionHandleResult result = exceptionHandlerService.resolve(id, solution, handlerId, handlerName);
        
        return result.getSuccess() ? 
                ApiResponse.success(result) : 
                ApiResponse.error(result.getMessage());
    }
    
    /**
     * 执行补偿
     */
    @PostMapping("/{id}/compensate")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "执行补偿")
    public ApiResponse<CompensationResult> compensate(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Parameter(description = "补偿类型") @RequestParam String compensationType,
            @Parameter(description = "补偿金额") @RequestParam BigDecimal compensationAmount
    ) {
        log.info("执行补偿：id={}, type={}, amount={}", id, compensationType, compensationAmount);
        
        ExceptionRecord record = exceptionRecordService.getById(id);
        if (record == null) {
            return ApiResponse.error("异常记录不存在");
        }
        
        CompensationResult result = exceptionHandlerService.compensate(
                record, 
                compensationType, 
                compensationAmount
        );
        
        return result.getSuccess() ? 
                ApiResponse.success(result) : 
                ApiResponse.error(result.getMessage());
    }
    
    /**
     * 查询订单异常统计
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF', 'MERCHANT')")
    @Operation(summary = "查询订单异常统计")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "订单 ID") @RequestParam(required = false) String orderId,
            @Parameter(description = "异常类型") @RequestParam(required = false) Integer exceptionType
    ) {
        log.info("查询订单异常统计");
        
        Map<String, Object> stats = new HashMap<>();
        
        // TODO: 实现统计逻辑
        stats.put("totalCount", 0);
        stats.put("pendingCount", 0);
        stats.put("processingCount", 0);
        stats.put("resolvedCount", 0);
        
        return ApiResponse.success(stats);
    }
    
    /**
     * 获取用户的订单异常列表
     */
    @GetMapping("/my-exceptions")
    @PreAuthorize("hasRole('USER')")
    @Operation(summary = "获取我的订单异常")
    public ApiResponse<List<ExceptionRecord>> getMyExceptions(
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页条数") @RequestParam(defaultValue = "10") Integer pageSize
    ) {
        log.info("获取我的订单异常");
        
        // TODO: 从上下文获取当前用户 ID
        Long userId = 1L;
        
        List<ExceptionRecord> list = exceptionRecordService.getUserExceptions(userId, pageSize);
        return ApiResponse.success(list);
    }
}
