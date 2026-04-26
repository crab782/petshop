package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.QualityExceptionDTO;
import com.petshop.dto.pms.QualityExceptionHandleRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 质量异常控制器
 * 用于处理服务质量异常
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/quality/exceptions")
@Tag(name = "质量异常管理", description = "质量异常管理相关接口")
public class PmsQualityExceptionController {

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:quality:exception:list')")
    @Operation(summary = "获取异常列表", description = "获取质量异常列表")
    public ApiResponse<List<QualityExceptionDTO>> getQualityExceptionList(
            @RequestParam(required = false) Long merchantId,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取质量异常列表，merchantId: {}, type: {}, status: {}, page: {}, size: {}", 
                merchantId, type, status, page, size);
        try {
            List<QualityExceptionDTO> exceptionList = List.of();
            return ApiResponse.success(exceptionList);
        } catch (Exception e) {
            log.error("获取质量异常列表失败", e);
            return ApiResponse.error("获取异常列表失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/handle")
    @PreAuthorize("hasAuthority('admin:pms:quality:exception:handle')")
    @Operation(summary = "处理异常", description = "处理指定的质量异常")
    public ApiResponse<Void> handleQualityException(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Validated @RequestBody QualityExceptionHandleRequest request
    ) {
        log.info("处理质量异常，id: {}, handleType: {}, reason: {}", id, request.getHandleType(), request.getReason());
        try {
            return ApiResponse.success("处理异常成功");
        } catch (Exception e) {
            log.error("处理质量异常失败，id: {}", id, e);
            return ApiResponse.error("处理异常失败：" + e.getMessage());
        }
    }
}
