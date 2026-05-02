package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/mobile/appointment")
@Tag(name = "移动端-预约管理", description = "移动端预约相关接口")
public class MobileAppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    @Operation(summary = "创建预约", description = "创建服务预约")
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createAppointment(
            @RequestBody CreateAppointmentRequest request) {
        try {
            Integer userId = 1;
            Map<String, Object> result = appointmentService.validateAndCreateAppointment(
                userId,
                request.getServiceId(),
                request.getTimeSlotId(),
                request.getPetId(),
                request.getRemark(),
                request.getServiceType(),
                request.getServiceRequirements(),
                request.getDistance(),
                request.getAddress(),
                request.getEmergencyContact()
            );
            return ResponseEntity.ok(ApiResponse.success("预约成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建预约失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取预约列表", description = "分页获取预约列表")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<PageResponse<AppointmentDTO>>> getAppointmentList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) Integer status) {
        try {
            Pageable pageable = PageRequest.of(page - 1, pageSize);
            Page<AppointmentDTO> appointmentPage = appointmentService.getAppointmentList(pageable, status);
            
            PageResponse<AppointmentDTO> response = new PageResponse<>();
            response.setList(appointmentPage.getContent());
            response.setTotal(appointmentPage.getTotalElements());
            response.setPage(page);
            response.setPageSize(pageSize);
            response.setTotalPages(appointmentPage.getTotalPages());
            
            return ResponseEntity.ok(ApiResponse.success("获取成功", response));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取预约列表失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取预约详情", description = "根据ID获取预约详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AppointmentDTO>> getAppointmentDetail(@PathVariable Long id) {
        try {
            AppointmentDTO appointment = appointmentService.getAppointmentById(id);
            return ResponseEntity.ok(ApiResponse.success("获取成功", appointment));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取预约详情失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "取消预约", description = "取消预约")
    @PostMapping("/cancel")
    public ResponseEntity<ApiResponse<Map<String, Object>>> cancelAppointment(@RequestBody Map<String, Object> request) {
        try {
            Long id = Long.valueOf(request.get("id").toString());
            Integer userId = 1;
            String reason = request.get("reason") != null ? request.get("reason").toString() : "";
            Map<String, Object> result = appointmentService.cancelAppointment(id.intValue(), userId, reason);
            return ResponseEntity.ok(ApiResponse.success("取消成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "取消预约失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "修改预约", description = "修改预约时间")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AppointmentDTO>> updateAppointment(
            @PathVariable Long id,
            @RequestBody AppointmentDTO appointmentDTO) {
        try {
            AppointmentDTO result = appointmentService.updateAppointment(id, appointmentDTO);
            return ResponseEntity.ok(ApiResponse.success("修改成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "修改预约失败: " + e.getMessage()));
        }
    }
}
