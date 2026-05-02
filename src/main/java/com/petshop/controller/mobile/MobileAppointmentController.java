package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mobile/appointment")
@Tag(name = "移动端 - 预约管理", description = "移动端预约相关接口")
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
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAppointmentList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status) {
        try {
            Integer userId = 1;
            Map<String, Object> result = appointmentService.getUserAppointments(userId, status, page, pageSize);
            return ResponseEntity.ok(ApiResponse.success("获取成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取预约列表失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "获取预约详情", description = "根据 ID 获取预约详情")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAppointmentDetail(@PathVariable Integer id) {
        try {
            Integer userId = 1;
            Map<String, Object> result = appointmentService.getAppointmentDetail(id, userId);
            return ResponseEntity.ok(ApiResponse.success("获取成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取预约详情失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "取消预约", description = "取消预约")
    @PostMapping("/cancel")
    public ResponseEntity<ApiResponse<Map<String, Object>>> cancelAppointment(@RequestBody Map<String, Object> request) {
        try {
            Integer id = (Integer) request.get("id");
            Integer userId = 1;
            String reason = request.get("reason") != null ? request.get("reason").toString() : "";
            Map<String, Object> result = appointmentService.cancelAppointment(id, userId, reason);
            return ResponseEntity.ok(ApiResponse.success("取消成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "取消预约失败：" + e.getMessage()));
        }
    }

    @Operation(summary = "修改预约", description = "修改预约时间")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AppointmentDTO>> updateAppointment(
            @PathVariable Integer id,
            @RequestBody AppointmentDTO appointmentDTO) {
        try {
            com.petshop.entity.Appointment appointment = appointmentService.findById(id);
            if (appointment != null) {
                appointment.setNotes(appointmentDTO.getRemark());
                appointment.setStatus(appointmentDTO.getStatus());
                appointmentService.update(appointment);
                AppointmentDTO result = appointmentService.findByIdAndUserId(id, 1);
                return ResponseEntity.ok(ApiResponse.success("修改成功", result));
            }
            return ResponseEntity.status(404)
                    .body(ApiResponse.error(404, "预约不存在"));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "修改预约失败：" + e.getMessage()));
        }
    }
}
