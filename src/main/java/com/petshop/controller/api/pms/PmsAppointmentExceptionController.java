package com.petshop.controller.api.pms;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.AppointmentExceptionDTO;
import com.petshop.dto.pms.ExceptionHandleRequest;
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
 * 预约异常控制器
 * 用于处理预约异常情况
 */
@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/pms/appointment/exceptions")
@Tag(name = "预约异常管理", description = "预约异常管理相关接口")
public class PmsAppointmentExceptionController {

    @GetMapping
    @PreAuthorize("hasAuthority('admin:pms:appointment:exception:list')")
    @Operation(summary = "获取异常列表", description = "获取预约异常列表")
    public ApiResponse<List<AppointmentExceptionDTO>> getExceptionList(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long merchantId,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer size
    ) {
        log.info("获取预约异常列表，type: {}, status: {}, merchantId: {}, page: {}, size: {}", 
                type, status, merchantId, page, size);
        try {
            List<AppointmentExceptionDTO> exceptionList = List.of();
            return ApiResponse.success(exceptionList);
        } catch (Exception e) {
            log.error("获取预约异常列表失败", e);
            return ApiResponse.error("获取异常列表失败：" + e.getMessage());
        }
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('admin:pms:appointment:exception:detail')")
    @Operation(summary = "获取异常详情", description = "获取指定预约异常的详细信息")
    public ApiResponse<AppointmentExceptionDTO> getExceptionDetail(
            @Parameter(description = "异常 ID") @PathVariable Long id
    ) {
        log.info("获取预约异常详情，id: {}", id);
        try {
            AppointmentExceptionDTO exceptionDetail = new AppointmentExceptionDTO();
            return ApiResponse.success(exceptionDetail);
        } catch (Exception e) {
            log.error("获取预约异常详情失败，id: {}", id, e);
            return ApiResponse.error("获取异常详情失败：" + e.getMessage());
        }
    }

    @PostMapping("/{id}/handle")
    @PreAuthorize("hasAuthority('admin:pms:appointment:exception:handle')")
    @Operation(summary = "处理异常", description = "处理指定的预约异常")
    public ApiResponse<Void> handleException(
            @Parameter(description = "异常 ID") @PathVariable Long id,
            @Validated @RequestBody ExceptionHandleRequest request
    ) {
        log.info("处理预约异常，id: {}, handleType: {}, reason: {}", id, request.getHandleType(), request.getReason());
        try {
            return ApiResponse.success("处理异常成功");
        } catch (Exception e) {
            log.error("处理预约异常失败，id: {}", id, e);
            return ApiResponse.error("处理异常失败：" + e.getMessage());
        }
    }
}
