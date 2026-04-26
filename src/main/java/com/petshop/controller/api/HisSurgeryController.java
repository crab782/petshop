package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.his.*;
import com.petshop.service.his.HisSurgeryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

/**
 * HIS 手术室管理 Controller
 * 提供手术室、手术预约、手术记录、手术器械等管理接口
 */
@Tag(name = "HIS 手术室管理", description = "手术室管理相关接口")
@RestController
@RequestMapping("/api/merchant/his")
@RequiredArgsConstructor
public class HisSurgeryController {

    private final HisSurgeryService surgeryService;

    @Operation(summary = "获取手术室列表", description = "获取商家下的手术室列表，支持状态和类型筛选")
    @GetMapping("/surgery-rooms")
    public ApiResponse<?> getSurgeryRooms(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @Parameter(description = "类型筛选") @RequestParam(required = false) String roomType,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryRooms(merchantId, status, roomType, page, size);
    }

    @Operation(summary = "获取手术室详情", description = "根据 ID 获取手术室详细信息")
    @GetMapping("/surgery-rooms/{id}")
    public ApiResponse<?> getSurgeryRoom(
            @Parameter(description = "手术室 ID") @PathVariable Long id) {
        return surgeryService.getSurgeryRoomById(id);
    }

    @Operation(summary = "创建手术室", description = "新增手术室信息")
    @PostMapping("/surgery-rooms")
    public ApiResponse<?> createSurgeryRoom(
            @RequestBody HisSurgeryRoom surgeryRoom,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        surgeryRoom.setMerchantId(merchantId);
        return surgeryService.createSurgeryRoom(surgeryRoom);
    }

    @Operation(summary = "更新手术室", description = "更新手术室信息")
    @PutMapping("/surgery-rooms/{id}")
    public ApiResponse<?> updateSurgeryRoom(
            @PathVariable Long id,
            @RequestBody HisSurgeryRoom surgeryRoom) {
        surgeryRoom.setId(id);
        return surgeryService.updateSurgeryRoom(surgeryRoom);
    }

    @Operation(summary = "删除手术室", description = "删除指定的手术室")
    @DeleteMapping("/surgery-rooms/{id}")
    public ApiResponse<?> deleteSurgeryRoom(
            @Parameter(description = "手术室 ID") @PathVariable Long id) {
        return surgeryService.deleteSurgeryRoom(id);
    }

    @Operation(summary = "创建手术预约", description = "创建新的手术预约申请")
    @PostMapping("/surgery-appointments")
    public ApiResponse<?> createSurgeryAppointment(
            @RequestBody HisSurgeryAppointment appointment,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        appointment.setMerchantId(merchantId);
        return surgeryService.createSurgeryAppointment(appointment);
    }

    @Operation(summary = "更新手术预约", description = "更新手术预约信息")
    @PutMapping("/surgery-appointments/{id}")
    public ApiResponse<?> updateSurgeryAppointment(
            @PathVariable Long id,
            @RequestBody HisSurgeryAppointment appointment) {
        appointment.setId(id);
        return surgeryService.updateSurgeryAppointment(appointment);
    }

    @Operation(summary = "获取手术预约列表", description = "获取商家的手术预约列表")
    @GetMapping("/surgery-appointments")
    public ApiResponse<?> getSurgeryAppointments(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryAppointments(merchantId, status, page, size);
    }

    @Operation(summary = "获取手术预约详情", description = "根据 ID 获取手术预约详细信息")
    @GetMapping("/surgery-appointments/{id}")
    public ApiResponse<?> getSurgeryAppointment(
            @Parameter(description = "手术预约 ID") @PathVariable Long id) {
        return surgeryService.getSurgeryAppointmentById(id);
    }

    @Operation(summary = "确认手术预约", description = "确认手术预约")
    @PostMapping("/surgery-appointments/{id}/confirm")
    public ApiResponse<?> confirmSurgeryAppointment(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long userId = getUserId(userDetails);
        return surgeryService.confirmSurgeryAppointment(id, userId);
    }

    @Operation(summary = "取消手术预约", description = "取消手术预约")
    @PostMapping("/surgery-appointments/{id}/cancel")
    public ApiResponse<?> cancelSurgeryAppointment(
            @PathVariable Long id,
            @Parameter(description = "取消原因") @RequestParam String reason,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long userId = getUserId(userDetails);
        return surgeryService.cancelSurgeryAppointment(id, reason, userId);
    }

    @Operation(summary = "创建手术记录", description = "创建手术记录")
    @PostMapping("/surgery-records")
    public ApiResponse<?> createSurgeryRecord(
            @RequestBody HisSurgeryRecord record,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        record.setMerchantId(merchantId);
        return surgeryService.createSurgeryRecord(record);
    }

    @Operation(summary = "更新手术记录", description = "更新手术记录信息")
    @PutMapping("/surgery-records/{id}")
    public ApiResponse<?> updateSurgeryRecord(
            @PathVariable Long id,
            @RequestBody HisSurgeryRecord record) {
        record.setId(id);
        return surgeryService.updateSurgeryRecord(record);
    }

    @Operation(summary = "获取手术记录列表", description = "获取商家的手术记录列表")
    @GetMapping("/surgery-records")
    public ApiResponse<?> getSurgeryRecords(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryRecords(merchantId, page, size);
    }

    @Operation(summary = "获取手术记录详情", description = "根据 ID 获取手术记录详细信息")
    @GetMapping("/surgery-records/{id}")
    public ApiResponse<?> getSurgeryRecord(
            @Parameter(description = "手术记录 ID") @PathVariable Long id) {
        return surgeryService.getSurgeryRecordById(id);
    }

    @Operation(summary = "审核手术记录", description = "审核手术记录")
    @PostMapping("/surgery-records/{id}/review")
    public ApiResponse<?> reviewSurgeryRecord(
            @PathVariable Long id,
            @Parameter(description = "审核状态") @RequestParam String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long reviewerId = getUserId(userDetails);
        return surgeryService.reviewSurgeryRecord(id, status, reviewerId);
    }

    @Operation(summary = "获取手术器械列表", description = "获取商家的手术器械列表")
    @GetMapping("/surgery-instruments")
    public ApiResponse<?> getSurgeryInstruments(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "类别筛选") @RequestParam(required = false) String category,
            @Parameter(description = "状态筛选") @RequestParam(required = false) String status,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryInstruments(merchantId, category, status, page, size);
    }

    @Operation(summary = "获取手术器械详情", description = "根据 ID 获取手术器械详细信息")
    @GetMapping("/surgery-instruments/{id}")
    public ApiResponse<?> getSurgeryInstrument(
            @Parameter(description = "手术器械 ID") @PathVariable Long id) {
        return surgeryService.getSurgeryInstrumentById(id);
    }

    @Operation(summary = "创建手术器械", description = "新增手术器械")
    @PostMapping("/surgery-instruments")
    public ApiResponse<?> createSurgeryInstrument(
            @RequestBody HisSurgeryInstrument instrument,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        instrument.setMerchantId(merchantId);
        return surgeryService.createSurgeryInstrument(instrument);
    }

    @Operation(summary = "更新手术器械", description = "更新手术器械信息")
    @PutMapping("/surgery-instruments/{id}")
    public ApiResponse<?> updateSurgeryInstrument(
            @PathVariable Long id,
            @RequestBody HisSurgeryInstrument instrument) {
        instrument.setId(id);
        return surgeryService.updateSurgeryInstrument(instrument);
    }

    @Operation(summary = "删除手术器械", description = "删除手术器械")
    @DeleteMapping("/surgery-instruments/{id}")
    public ApiResponse<?> deleteSurgeryInstrument(
            @Parameter(description = "手术器械 ID") @PathVariable Long id) {
        return surgeryService.deleteSurgeryInstrument(id);
    }

    @Operation(summary = "创建消毒记录", description = "创建手术室或器械的消毒记录")
    @PostMapping("/disinfection-records")
    public ApiResponse<?> createDisinfectionRecord(
            @RequestBody HisDisinfectionRecord record,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        record.setMerchantId(merchantId);
        return surgeryService.createDisinfectionRecord(record);
    }

    @Operation(summary = "获取消毒记录列表", description = "获取消毒记录列表")
    @GetMapping("/disinfection-records")
    public ApiResponse<?> getDisinfectionRecords(
            @Parameter(description = "页码", example = "1") @RequestParam(defaultValue = "1") Integer page,
            @Parameter(description = "每页大小", example = "10") @RequestParam(defaultValue = "10") Integer size,
            @Parameter(description = "对象类型") @RequestParam(required = false) String objectType,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getDisinfectionRecords(merchantId, objectType, page, size);
    }

    @Operation(summary = "获取手术室统计信息", description = "获取手术室统计数据")
    @GetMapping("/surgery-stats")
    public ApiResponse<?> getSurgeryStats(
            @Parameter(description = "开始日期") @RequestParam(required = false) String startDate,
            @Parameter(description = "结束日期") @RequestParam(required = false) String endDate,
            @AuthenticationPrincipal UserDetails userDetails) {
        
        Long merchantId = getMerchantId(userDetails);
        return surgeryService.getSurgeryStats(merchantId, startDate, endDate);
    }

    /**
     * 从 UserDetails 中获取商家 ID
     */
    private Long getMerchantId(UserDetails userDetails) {
        // 实际项目中需要从 token 或 session 中获取商家 ID
        // 这里简化处理，假设 userDetails.getUsername() 包含商家 ID
        return 1L; // TODO: 实现真实的商家 ID 获取逻辑
    }

    /**
     * 从 UserDetails 中获取用户 ID
     */
    private Long getUserId(UserDetails userDetails) {
        // 实际项目中需要从 token 或 session 中获取用户 ID
        return 1L; // TODO: 实现真实的用户 ID 获取逻辑
    }
}
