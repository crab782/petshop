package com.petshop.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.constants.ExceptionConstants;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.response.PageResult;
import com.petshop.entity.exception.ExceptionRecord;
import com.petshop.service.ExceptionRecordService;
import com.petshop.service.exception.ExceptionHandlerService;
import com.petshop.service.exception.ExceptionHandleResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * 异常管理控制器
 */
@Slf4j
@RestController
@RequestMapping("/api/exception")
@Tag(name = "异常管理", description = "异常记录管理相关接口")
public class ExceptionController {
    
    @Autowired
    private ExceptionRecordService exceptionRecordService;
    
    @Autowired
    private ExceptionHandlerService exceptionHandlerService;
    
    /**
     * 查询异常列表
     */
    @GetMapping("/list")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "查询异常列表")
    public ApiResponse<PageResult<ExceptionRecord>> list(
            @Parameter(description = "异常类型") @RequestParam(required = false) Integer exceptionType,
            @Parameter(description = "异常状态") @RequestParam(required = false) String status,
            @Parameter(description = "业务类型") @RequestParam(required = false) String businessType,
            @Parameter(description = "关键字") @RequestParam(required = false) String keyword,
            @Parameter(description = "异常等级") @RequestParam(required = false) Integer exceptionLevel,
            @Parameter(description = "开始时间") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime,
            @Parameter(description = "页码") @RequestParam(defaultValue = "1") Integer pageNum,
            @Parameter(description = "每页条数") @RequestParam(defaultValue = "20") Integer pageSize
    ) {
        log.info("查询异常列表：pageNum={}, pageSize={}", pageNum, pageSize);
        int safePageNum = pageNum == null || pageNum < 1 ? 1 : pageNum;
        int safePageSize = pageSize == null || pageSize < 1 ? ExceptionConstants.DEFAULT_PAGE_SIZE
                : Math.min(pageSize, ExceptionConstants.MAX_PAGE_SIZE);

        LambdaQueryWrapper<ExceptionRecord> wrapper = new LambdaQueryWrapper<>();
        if (exceptionType != null) {
            wrapper.eq(ExceptionRecord::getExceptionType, exceptionType);
        }
        if (StringUtils.hasText(status)) {
            wrapper.eq(ExceptionRecord::getExceptionStatus, status.trim().toUpperCase());
        }
        if (StringUtils.hasText(businessType)) {
            wrapper.eq(ExceptionRecord::getBusinessType, businessType);
        }
        if (exceptionLevel != null) {
            wrapper.eq(ExceptionRecord::getExceptionLevel, exceptionLevel);
        }
        if (StringUtils.hasText(keyword)) {
            String kw = keyword.trim();
            wrapper.and(w -> w.like(ExceptionRecord::getTitle, kw)
                    .or().like(ExceptionRecord::getExceptionNo, kw)
                    .or().like(ExceptionRecord::getDescription, kw));
        }
        if (startTime != null) {
            wrapper.ge(ExceptionRecord::getOccurTime, startTime);
        }
        if (endTime != null) {
            wrapper.le(ExceptionRecord::getOccurTime, endTime);
        }
        wrapper.orderByDesc(ExceptionRecord::getOccurTime).orderByDesc(ExceptionRecord::getId);

        Page<ExceptionRecord> page = exceptionRecordService.page(new Page<>(safePageNum, safePageSize), wrapper);
        PageResult<ExceptionRecord> pageResult = PageResult.<ExceptionRecord>builder()
                .list(page.getRecords())
                .total(page.getTotal())
                .pageNum(safePageNum)
                .pageSize(safePageSize)
                .pages((int) page.getPages())
                .current(page.getCurrent())
                .size(page.getSize())
                .build();
        return ApiResponse.success(pageResult);
    }
    
    /**
     * 获取异常详情
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "获取异常详情")
    public ApiResponse<ExceptionRecord> getDetail(
            @Parameter(description = "异常 ID") @PathVariable Long id
    ) {
        log.info("获取异常详情：id={}", id);
        
        ExceptionRecord record = exceptionRecordService.getById(id);
        if (record == null) {
            return ApiResponse.error("异常记录不存在");
        }
        
        return ApiResponse.success(record);
    }
    
    /**
     * 分配异常
     */
    @PostMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "分配异常")
    public ApiResponse<String> assign(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "处理人姓名") @RequestParam String handlerName,
            @Parameter(description = "分配说明") @RequestParam(required = false) String remark
    ) {
        log.info("分配异常：id={}, handlerId={}, handlerName={}", id, handlerId, handlerName);
        
        boolean success = exceptionRecordService.assignException(id, handlerId, handlerName, remark);
        return success ? ApiResponse.success("分配成功") : ApiResponse.error("分配失败");
    }
    
    /**
     * 解决异常
     */
    @PostMapping("/{id}/resolve")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "解决异常")
    public ApiResponse<ExceptionHandleResult> resolve(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Parameter(description = "解决方案") @RequestParam String solution,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId,
            @Parameter(description = "处理人姓名") @RequestParam String handlerName
    ) {
        log.info("解决异常：id={}, handlerId={}", id, handlerId);
        
        ExceptionHandleResult result = exceptionHandlerService.resolve(id, solution, handlerId, handlerName);
        
        if (result.getSuccess()) {
            return ApiResponse.success(result);
        } else {
            return ApiResponse.error(result.getMessage());
        }
    }
    
    /**
     * 关闭异常
     */
    @PostMapping("/{id}/close")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "关闭异常")
    public ApiResponse<String> close(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Parameter(description = "关闭说明") @RequestParam String remark,
            @Parameter(description = "处理人 ID") @RequestParam Long handlerId
    ) {
        log.info("关闭异常：id={}, handlerId={}", id, handlerId);
        
        exceptionHandlerService.close(id, remark, handlerId);
        return ApiResponse.success("关闭成功");
    }
    
    /**
     * 升级异常
     */
    @PostMapping("/{id}/escalate")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "升级异常")
    public ApiResponse<ExceptionRecord> escalate(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Parameter(description = "升级原因") @RequestParam String reason
    ) {
        log.info("升级异常：id={}, reason={}", id, reason);
        
        ExceptionRecord record = exceptionHandlerService.escalate(id, reason);
        return ApiResponse.success(record);
    }
    
    /**
     * 查询待处理异常
     */
    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "查询待处理异常")
    public ApiResponse<List<ExceptionRecord>> getPendingExceptions(
            @Parameter(description = "业务类型") @RequestParam(required = false) String businessType,
            @Parameter(description = "数量限制") @RequestParam(required = false, defaultValue = "20") Integer limit
    ) {
        log.info("查询待处理异常：businessType={}, limit={}", businessType, limit);
        
        List<ExceptionRecord> list = exceptionRecordService.getPendingExceptions(businessType, limit);
        return ApiResponse.success(list);
    }
    
    /**
     * 查询超时异常
     */
    @GetMapping("/overdue")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "查询超时异常")
    public ApiResponse<List<ExceptionRecord>> getOverdueExceptions() {
        log.info("查询超时异常");
        
        List<ExceptionRecord> list = exceptionRecordService.getOverdueExceptions();
        return ApiResponse.success(list);
    }
    
    /**
     * 获取统计信息
     */
    @GetMapping("/statistics")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF')")
    @Operation(summary = "获取统计信息")
    public ApiResponse<Map<String, Object>> getStatistics(
            @Parameter(description = "异常类型") @RequestParam(required = false) Integer exceptionType,
            @Parameter(description = "状态") @RequestParam(required = false) String status,
            @Parameter(description = "开始时间") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startTime,
            @Parameter(description = "结束时间") @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endTime
    ) {
        log.info("获取统计信息");

        Map<String, Object> stats = exceptionRecordService.getExceptionStatistics(
                exceptionType, status, startTime, endTime
        );
        return ApiResponse.success(stats);
    }
    
    /**
     * 获取处理进度
     */
    @GetMapping("/{id}/progress")
    @PreAuthorize("hasAnyRole('ADMIN', 'STAFF', 'USER')")
    @Operation(summary = "获取处理进度")
    public ApiResponse<Map<String, Object>> getProgress(
            @Parameter(description = "异常 ID") @PathVariable Long id
    ) {
        log.info("获取处理进度：id={}", id);
        
        Map<String, Object> progress = exceptionHandlerService.getProcessProgress(id);
        return ApiResponse.success(progress);
    }
    
    /**
     * 导出异常记录
     */
    @PostMapping("/export")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "导出异常记录")
    public ApiResponse<byte[]> export(
            @Parameter(description = "异常 ID 列表") @RequestBody List<Long> ids,
            @Parameter(description = "导出格式") @RequestParam(defaultValue = "xlsx") String format
    ) {
        log.info("导出异常记录：format={}", format);
        
        byte[] data = exceptionRecordService.exportExceptions(ids, format);
        return ApiResponse.success(data);
    }
}
