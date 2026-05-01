package com.petshop.controller.mobile;

import com.petshop.dto.*;
import com.petshop.entity.Appointment;
import com.petshop.service.AppointmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/mobile/appointment")
@Tag(name = "移动端-预约管理", description = "移动端预约相关接口")
public class MobileAppointmentController {

    @Autowired
    private AppointmentService appointmentService;

    private Integer getCurrentUserId() {
        return 1;
    }

    @Operation(summary = "创建预约", description = "创建服务预约")
    @PostMapping("/create")
    public ResponseEntity<ApiResponse<CreateAppointmentResultDTO>> createAppointment(
            @RequestBody CreateAppointmentRequest request) {
        try {
            Integer userId = getCurrentUserId();
            Appointment appointment = appointmentService.createAppointmentWithTimeSlot(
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
            
            CreateAppointmentResultDTO result = CreateAppointmentResultDTO.builder()
                .appointmentId(appointment.getId())
                .status(appointment.getStatus())
                .totalPrice(appointment.getTotalPrice())
                .appointmentTime(appointment.getAppointmentTime())
                .expireTime(appointment.getCreatedAt().plusMinutes(30))
                .message("预约创建成功")
                .build();
            
            return ResponseEntity.ok(ApiResponse.success("预约成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "创建预约失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "获取预约列表", description = "分页获取预约列表")
    @GetMapping("/list")
    public ResponseEntity<ApiResponse<PageResponse<AppointmentDTO>>> getAppointmentList(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String status) {
        try {
            Integer userId = getCurrentUserId();
            Map<String, Object> result = appointmentService.getUserAppointments(userId, status, page, pageSize);
            
            PageResponse<AppointmentDTO> response = new PageResponse<>();
            response.setList((java.util.List<AppointmentDTO>) result.get("data"));
            response.setTotal((Long) result.get("total"));
            response.setPage(page);
            response.setPageSize(pageSize);
            response.setTotalPages((Integer) result.get("totalPages"));
            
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
            Integer userId = getCurrentUserId();
            AppointmentDTO appointment = appointmentService.findByIdAndUserId(id.intValue(), userId);
            if (appointment == null) {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "预约不存在或无权访问"));
            }
            return ResponseEntity.ok(ApiResponse.success("获取成功", appointment));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "获取预约详情失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "取消预约", description = "取消预约")
    @PostMapping("/cancel")
    public ResponseEntity<ApiResponse<Void>> cancelAppointment(@RequestBody Map<String, Object> request) {
        try {
            Integer userId = getCurrentUserId();
            Long id = Long.valueOf(request.get("id").toString());
            String reason = request.get("reason") != null ? request.get("reason").toString() : "";
            appointmentService.cancelAppointment(id.intValue(), userId, reason);
            return ResponseEntity.ok(ApiResponse.success("取消成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "取消预约失败: " + e.getMessage()));
        }
    }

    @Operation(summary = "修改预约", description = "修改预约时间")
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AppointmentDTO>> updateAppointment(
            @PathVariable Long id,
            @RequestBody AppointmentDTO appointmentDTO) {
        try {
            Integer userId = getCurrentUserId();
            Appointment existingAppointment = appointmentService.findById(id.intValue());
            if (existingAppointment == null || !existingAppointment.getUserId().equals(userId)) {
                return ResponseEntity.status(404)
                        .body(ApiResponse.error(404, "预约不存在或无权修改"));
            }
            
            if (appointmentDTO.getAppointmentTime() != null) {
                existingAppointment.setAppointmentTime(appointmentDTO.getAppointmentTime());
            }
            if (appointmentDTO.getRemark() != null) {
                existingAppointment.setNotes(appointmentDTO.getRemark());
            }
            
            Appointment updated = appointmentService.update(existingAppointment);
            AppointmentDTO result = appointmentService.findByIdAndUserId(updated.getId(), userId);
            
            return ResponseEntity.ok(ApiResponse.success("修改成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(ApiResponse.error(500, "修改预约失败: " + e.getMessage()));
        }
    }
}
