package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.pms.*;
import com.petshop.entity.Merchant;
import com.petshop.entity.pms.PmsAppointment;
import com.petshop.entity.pms.PmsAppointmentException;
import com.petshop.entity.pms.PmsAppointmentReminder;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.mapper.MerchantMapper;
import com.petshop.service.pms.*;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/merchant/pms/appointments")
public class PmsAppointmentController {

    @Autowired
    private PmsAppointmentService appointmentService;

    @Autowired
    private PmsAppointmentQueueService queueService;

    @Autowired
    private PmsAppointmentReminderService reminderService;

    @Autowired
    private PmsAppointmentExceptionService exceptionService;

    @Autowired
    private MerchantMapper merchantMapper;

    private Merchant getCurrentMerchant() {
        org.springframework.security.core.Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        String phone;
        if (authentication.getPrincipal() instanceof UserDetails) {
            phone = ((UserDetails) authentication.getPrincipal()).getUsername();
        } else {
            phone = authentication.getPrincipal().toString();
        }
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<com.petshop.entity.Merchant>().eq(com.petshop.entity.Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    /**
     * 获取预约列表
     * GET /api/merchant/pms/appointments
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<PmsAppointment>>> getAppointmentList(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String source,
            @RequestParam(required = false) Integer technicianId,
            @RequestParam(required = false) Integer serviceItemId,
            @RequestParam(required = false) Integer userId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        
        Merchant merchant = getCurrentMerchant();
        
        AppointmentListQuery query = new AppointmentListQuery();
        query.setPage(page);
        query.setPageSize(pageSize);
        query.setStatus(status);
        query.setSource(source);
        query.setTechnicianId(technicianId);
        query.setServiceItemId(serviceItemId);
        query.setUserId(userId);
        query.setKeyword(keyword);
        query.setStartDate(startDate);
        query.setEndDate(endDate);

        List<PmsAppointment> appointments = appointmentService.getAppointmentList(merchant.getId(), query);
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    /**
     * 获取预约详情
     * GET /api/merchant/pms/appointments/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PmsAppointment>> getAppointmentDetail(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.getAppointmentById(merchant.getId(), id);
        return ResponseEntity.ok(ApiResponse.success(appointment));
    }

    /**
     * 创建预约
     * POST /api/merchant/pms/appointments
     */
    @PostMapping
    public ResponseEntity<ApiResponse<PmsAppointment>> createAppointment(
            @RequestBody AppointmentCreateRequest request) {
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.createAppointment(merchant.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("预约创建成功", appointment));
    }

    /**
     * 更新预约
     * PUT /api/merchant/pms/appointments/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<PmsAppointment>> updateAppointment(
            @PathVariable Integer id,
            @RequestBody AppointmentUpdateRequest request) {
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.updateAppointment(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("预约更新成功", appointment));
    }

    /**
     * 取消预约
     * DELETE /api/merchant/pms/appointments/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> cancelAppointment(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        String reason = request.get("reason");
        appointmentService.cancelAppointment(merchant.getId(), id, reason);
        return ResponseEntity.ok(ApiResponse.success("预约取消成功", null));
    }

    /**
     * 确认预约
     * PUT /api/merchant/pms/appointments/{id}/confirm
     */
    @PutMapping("/{id}/confirm")
    public ResponseEntity<ApiResponse<PmsAppointment>> confirmAppointment(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.confirmAppointment(merchant.getId(), id);
        return ResponseEntity.ok(ApiResponse.success("预约确认成功", appointment));
    }

    /**
     * 分配技师/兽医
     * PUT /api/merchant/pms/appointments/{id}/allocate
     */
    @PutMapping("/{id}/allocate")
    public ResponseEntity<ApiResponse<PmsAppointment>> allocateTechnician(
            @PathVariable Integer id,
            @RequestBody AppointmentAllocateRequest request) {
        Merchant merchant = getCurrentMerchant();
        PmsAppointment appointment = appointmentService.allocateTechnician(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("技师分配成功", appointment));
    }

    /**
     * 获取预约排队
     * GET /api/merchant/pms/appointments/queue
     */
    @GetMapping("/queue")
    public ResponseEntity<ApiResponse<List<QueueInfoVO>>> getAppointmentQueue() {
        Merchant merchant = getCurrentMerchant();
        List<QueueInfoVO> queue = queueService.getQueueList(merchant.getId());
        return ResponseEntity.ok(ApiResponse.success(queue));
    }

    /**
     * 发送预约提醒
     * PUT /api/merchant/pms/appointments/{id}/remind
     */
    @PutMapping("/{id}/remind")
    public ResponseEntity<ApiResponse<PmsAppointmentReminder>> sendReminder(
            @PathVariable Integer id,
            @RequestBody AppointmentReminderRequest request) {
        Merchant merchant = getCurrentMerchant();
        PmsAppointmentReminder reminder = reminderService.sendReminder(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("提醒发送成功", reminder));
    }

    /**
     * 获取异常预约
     * GET /api/merchant/pms/appointments/exceptions
     */
    @GetMapping("/exceptions")
    public ResponseEntity<ApiResponse<List<ExceptionInfoVO>>> getExceptions(
            @RequestParam(required = false) String status) {
        Merchant merchant = getCurrentMerchant();
        List<ExceptionInfoVO> exceptions = exceptionService.getExceptions(merchant.getId(), status);
        return ResponseEntity.ok(ApiResponse.success(exceptions));
    }

    /**
     * 上报预约异常
     * POST /api/merchant/pms/appointments/{id}/exception
     */
    @PostMapping("/{id}/exception")
    public ResponseEntity<ApiResponse<PmsAppointmentException>> reportException(
            @PathVariable Integer id,
            @RequestBody AppointmentExceptionRequest request) {
        Merchant merchant = getCurrentMerchant();
        PmsAppointmentException exception = exceptionService.reportException(merchant.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.success("异常上报成功", exception));
    }

    /**
     * 获取日历视图数据
     * GET /api/merchant/pms/appointments/calendar
     */
    @GetMapping("/calendar")
    public ResponseEntity<ApiResponse<List<PmsAppointment>>> getCalendarData(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(required = false) Integer technicianId,
            @RequestParam(required = false) String status) {
        
        Merchant merchant = getCurrentMerchant();
        
        AppointmentCalendarQuery query = new AppointmentCalendarQuery();
        query.setStartDate(startDate);
        query.setEndDate(endDate);
        query.setTechnicianId(technicianId);
        query.setStatus(status);

        List<PmsAppointment> appointments = appointmentService.getCalendarData(merchant.getId(), query);
        return ResponseEntity.ok(ApiResponse.success(appointments));
    }

    /**
     * 获取预约统计
     * GET /api/merchant/pms/appointments/stats
     */
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAppointmentStats(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate) {
        
        Merchant merchant = getCurrentMerchant();
        LocalDate start = startDate != null ? startDate : LocalDate.now().withDayOfMonth(1);
        LocalDate end = endDate != null ? endDate : LocalDate.now();

        Map<String, Object> stats = appointmentService.getAppointmentStats(merchant.getId(), start, end);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
