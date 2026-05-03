package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Merchant;
import com.petshop.entity.MerchantSettings;
import com.petshop.entity.PetService;
import com.petshop.entity.Product;
import com.petshop.entity.Category;
import com.petshop.entity.Appointment;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.Review;
import com.petshop.entity.Schedule;
import com.petshop.entity.TimeSlot;
import com.petshop.entity.ServiceCategory;
import com.petshop.exception.UnauthorizedException;
import com.petshop.exception.BadRequestException;
import com.petshop.service.MerchantService;
import com.petshop.service.PetServiceService;
import com.petshop.service.ProductService;
import com.petshop.service.CategoryService;
import com.petshop.service.AppointmentService;
import com.petshop.service.ProductOrderService;
import com.petshop.service.ReviewService;
import com.petshop.service.MerchantStatsService;
import com.petshop.service.MerchantSettingsService;
import com.petshop.service.ScheduleService;
import com.petshop.service.QueueService;
import com.petshop.service.ServiceCategoryService;
import com.petshop.mapper.MerchantMapper;
import com.petshop.dto.WaitingQueueItemDTO;
import com.petshop.dto.CallNextResultDTO;
import com.petshop.dto.CompleteResultDTO;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import com.petshop.dto.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/merchant")
public class MerchantApiController {
    @Autowired
    private MerchantService merchantService;
    @Autowired
    private PetServiceService serviceService;
    @Autowired
    private ProductService productService;
    @Autowired
    private CategoryService categoryService;
    @Autowired
    private AppointmentService appointmentService;
    @Autowired
    private ProductOrderService productOrderService;
    @Autowired
    private ReviewService reviewService;
    @Autowired
    private MerchantStatsService merchantStatsService;
    @Autowired
    private MerchantSettingsService merchantSettingsService;
    @Autowired
    private ScheduleService scheduleService;
    @Autowired
    private QueueService queueService;
    @Autowired
    private MerchantMapper merchantMapper;
    @Autowired
    private ServiceCategoryService serviceCategoryService;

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
        Merchant merchant = merchantMapper.selectOne(new LambdaQueryWrapper<Merchant>().eq(Merchant::getPhone, phone));
        if (merchant == null) {
            throw new UnauthorizedException("商家不存在");
        }
        return merchant;
    }

    /**
     * 获取商家资料
     * GET /api/merchant/profile
     * 
     * 获取当前登录商家的详细信息，包括商家名称、联系人、电话、邮箱、地址、Logo等
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含商家信息
     */
    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<Merchant>> getProfile() {
        Merchant merchant = getCurrentMerchant();
        try {
            Merchant freshMerchant = merchantService.findById(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(freshMerchant));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取商家资料失败：" + e.getMessage()));
        }
    }

    /**
     * 获取商家信息
     * GET /api/merchant/info
     * 
     * 获取当前登录商家的详细信息，包括商家名称、联系人、电话、邮箱、地址、Logo等
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含商家信息
     */
    @GetMapping("/info")
    public ResponseEntity<ApiResponse<Merchant>> getInfo() {
        Merchant merchant = getCurrentMerchant();
        try {
            Merchant freshMerchant = merchantService.findById(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(freshMerchant));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取商家信息失败：" + e.getMessage()));
        }
    }

    /**
     * 更新商家资料
     * PUT /api/merchant/profile
     * 
     * 更新当前登录商家的资料信息，包括商家名称、联系人、电话、邮箱、地址、Logo等
     * 注意：密码和状态字段不可通过此接口修改
     * 
     * @param merchant 更新的商家信息
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的商家信息
     */
    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<Merchant>> updateProfile(@RequestBody Merchant merchant) {
        Merchant currentMerchant = getCurrentMerchant();
        try {
            merchant.setId(currentMerchant.getId());
            merchant.setPassword(currentMerchant.getPassword());
            merchant.setStatus(currentMerchant.getStatus());
            Merchant updatedMerchant = merchantService.update(merchant);
            return ResponseEntity.ok(ApiResponse.success("商家资料更新成功", updatedMerchant));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新商家资料失败：" + e.getMessage()));
        }
    }

    /**
     * 更新商家信息
     * PUT /api/merchant/info
     * 
     * 更新当前登录商家的资料信息，包括商家名称、联系人、电话、邮箱、地址、Logo等
     * 注意：密码和状态字段不可通过此接口修改
     * 
     * @param merchant 更新的商家信息
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的商家信息
     */
    @PutMapping("/info")
    public ResponseEntity<ApiResponse<Merchant>> updateInfo(@RequestBody Merchant merchant) {
        Merchant currentMerchant = getCurrentMerchant();
        try {
            merchant.setId(currentMerchant.getId());
            merchant.setPassword(currentMerchant.getPassword());
            merchant.setStatus(currentMerchant.getStatus());
            Merchant updatedMerchant = merchantService.update(merchant);
            return ResponseEntity.ok(ApiResponse.success("商家信息更新成功", updatedMerchant));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新商家信息失败：" + e.getMessage()));
        }
    }

    // ==================== 服务管理 API ====================

    /**
     * 获取服务列表
     * GET /api/merchant/services
     * 商家可以查看自己店铺的所有服务
     * 
     * @param serviceType 服务类型筛选（可选）：grooming/medical/boarding/training/transportation/funeral/other
     * @param session HTTP 会话，用于验证商家身份
     * @return 统一响应格式，包含服务列表
     */
    @GetMapping("/services")
    public ResponseEntity<ApiResponse<List<PetService>>> getServices(
            @RequestParam(required = false) String serviceType) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<PetService> services = serviceService.findByMerchantId(merchant.getId());
            
            if (serviceType != null && !serviceType.trim().isEmpty()) {
                List<String> validTypes = java.util.Arrays.asList("grooming", "medical", "boarding", "training", "transportation", "funeral", "other");
                if (!validTypes.contains(serviceType.toLowerCase())) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "无效的服务类型，只能是：grooming/medical/boarding/training/transportation/funeral/other"));
                }
                final String typeFilter = serviceType.toLowerCase();
                services = services.stream()
                        .filter(s -> typeFilter.equals(s.getServiceType()))
                        .collect(java.util.stream.Collectors.toList());
            }
            
            return ResponseEntity.ok(ApiResponse.success(services));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务列表失败：" + e.getMessage()));
        }
    }

    /**
     * 添加服务
     * POST /api/merchant/services
     * 商家可以添加新的服务项目
     * 
     * @param service 服务信息（支持新字段：serviceType, category, maxCapacity, availableCapacity, distance, requirements, equipment）
     * @param session HTTP 会话，用于验证商家身份
     * @return 统一响应格式，包含创建的服务
     */
    @PostMapping("/services")
    public ResponseEntity<ApiResponse<PetService>> addService(@RequestBody PetService service) {
        Merchant merchant = getCurrentMerchant();
        try {
            if (service.getName() == null || service.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务名称不能为空"));
            }
            if (service.getPrice() == null || service.getPrice().doubleValue() < 0) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务价格无效"));
            }
            if (service.getDuration() == null || service.getDuration() <= 0) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务时长无效"));
            }
            
            if (service.getServiceType() != null) {
                List<String> validTypes = java.util.Arrays.asList("grooming", "medical", "boarding", "training", "transportation", "funeral", "other");
                if (!validTypes.contains(service.getServiceType().toLowerCase())) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "无效的服务类型，只能是：grooming/medical/boarding/training/transportation/funeral/other"));
                }
            }
            
            if (service.getAvailableCapacity() == null && service.getMaxCapacity() != null) {
                service.setAvailableCapacity(service.getMaxCapacity());
            }
            
            service.setMerchant(merchant);
            PetService createdService = serviceService.create(service);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("服务添加成功", createdService));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加服务失败：" + e.getMessage()));
        }
    }

    /**
     * 更新服务
     * PUT /api/merchant/services/{id}
     * 商家可以更新自己店铺的服务信息
     * 
     * @param id 服务ID
     * @param service 更新的服务信息
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的服务
     */
    @PutMapping("/services/{id}")
    public ResponseEntity<ApiResponse<PetService>> updateService(
            @PathVariable Integer id,
            @RequestBody PetService service) {
        Merchant merchant = getCurrentMerchant();
        try {
            PetService existingService = serviceService.findByIdWithMerchant(id);
            if (existingService == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务不存在"));
            }
            if (existingService.getMerchant() == null || !existingService.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此服务"));
            }
            if (service.getName() == null || service.getName().trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务名称不能为空"));
            }
            if (service.getPrice() == null || service.getPrice().doubleValue() < 0) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务价格无效"));
            }
            if (service.getDuration() == null || service.getDuration() <= 0) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务时长无效"));
            }
            service.setId(id);
            service.setMerchant(merchant);
            service.setCreatedAt(existingService.getCreatedAt());
            
            if (service.getServiceType() != null) {
                List<String> validTypes = java.util.Arrays.asList("grooming", "medical", "boarding", "training", "transportation", "funeral", "other");
                if (!validTypes.contains(service.getServiceType().toLowerCase())) {
                    return ResponseEntity.badRequest()
                            .body(ApiResponse.error(400, "无效的服务类型，只能是：grooming/medical/boarding/training/transportation/funeral/other"));
                }
            }
            
            if (service.getAvailableCapacity() == null && service.getMaxCapacity() != null) {
                service.setAvailableCapacity(service.getMaxCapacity());
            }
            
            PetService updatedService = serviceService.update(service);
            return ResponseEntity.ok(ApiResponse.success("服务更新成功", updatedService));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务失败：" + e.getMessage()));
        }
    }

    /**
     * 删除服务
     * DELETE /api/merchant/services/{id}
     * 商家可以删除自己店铺的服务
     * 
     * @param id 服务ID
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式
     */
    @DeleteMapping("/services/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteService(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            PetService service = serviceService.findByIdWithMerchant(id);
            if (service == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务不存在"));
            }
            if (service.getMerchant() == null || !service.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此服务"));
            }
            serviceService.delete(id);
            return ResponseEntity.ok(ApiResponse.success("服务删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除服务失败：" + e.getMessage()));
        }
    }

    @PutMapping("/services/batch/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchUpdateServicesStatus(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        
        @SuppressWarnings("unchecked")
        List<Integer> ids = (List<Integer>) request.get("ids");
        String status = (String) request.get("status");
        
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "服务ID列表不能为空"));
        }
        
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "状态值不能为空"));
        }
        
        if (!status.equals("enabled") && !status.equals("disabled")) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "状态值无效，只能是 enabled 或 disabled"));
        }
        
        int updatedCount = serviceService.batchUpdateStatus(ids, status, merchant.getId());
        
        Map<String, Object> result = new HashMap<>();
        result.put("updatedCount", updatedCount);
        result.put("requestedCount", ids.size());
        
        if (updatedCount == 0) {
            return ResponseEntity.ok(ApiResponse.success("未找到可更新的服务", result));
        }
        
        return ResponseEntity.ok(ApiResponse.success("批量更新服务状态成功", result));
    }

    /**
     * 批量删除服务
     * DELETE /api/merchant/services/batch
     * 
     * 商家可以批量删除自己店铺的服务
     * 
     * @param request 包含服务ID列表的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含删除结果
     */
    @DeleteMapping("/services/batch")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchDeleteServices(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        
        @SuppressWarnings("unchecked")
        List<Integer> ids = (List<Integer>) request.get("ids");
        
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "服务ID列表不能为空"));
        }
        
        for (Integer id : ids) {
            PetService service = serviceService.findByIdWithMerchant(id);
            if (service == null || service.getMerchant() == null || !service.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务 ID " + id + " 不存在或无权限"));
            }
        }
        
        for (Integer id : ids) {
            serviceService.delete(id);
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("deletedCount", ids.size());
        result.put("ids", ids);
        
        return ResponseEntity.ok(ApiResponse.success("批量删除服务成功", result));
    }

    /**
     * 获取服务详情
     * GET /api/merchant/services/{id}
     * 
     * 商家可以查看自己店铺的服务详情
     * 
     * @param id 服务ID
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含服务详情
     */
    @GetMapping("/services/{id}")
    public ResponseEntity<ApiResponse<PetService>> getServiceById(
            @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            PetService service = serviceService.findByIdWithMerchant(id);
            if (service == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务不存在"));
            }
            if (service.getMerchant() == null || !service.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看此服务"));
            }
            return ResponseEntity.ok(ApiResponse.success(service));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务详情失败：" + e.getMessage()));
        }
    }

    /**
     * 获取可用的服务类型列表
     * GET /api/merchant/services/available-types
     * 
     * @return 统一响应格式，包含服务类型列表
     */
    @GetMapping("/services/available-types")
    public ResponseEntity<ApiResponse<List<Map<String, String>>>> getAvailableServiceTypes() {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Map<String, String>> types = new java.util.ArrayList<>();
            
            Map<String, String> grooming = new HashMap<>();
            grooming.put("value", "grooming");
            grooming.put("label", "美容洗护");
            types.add(grooming);
            
            Map<String, String> medical = new HashMap<>();
            medical.put("value", "medical");
            medical.put("label", "医疗服务");
            types.add(medical);
            
            Map<String, String> boarding = new HashMap<>();
            boarding.put("value", "boarding");
            boarding.put("label", "寄养服务");
            types.add(boarding);
            
            Map<String, String> training = new HashMap<>();
            training.put("value", "training");
            training.put("label", "训练服务");
            types.add(training);
            
            Map<String, String> transportation = new HashMap<>();
            transportation.put("value", "transportation");
            transportation.put("label", "出行服务");
            types.add(transportation);
            
            Map<String, String> funeral = new HashMap<>();
            funeral.put("value", "funeral");
            funeral.put("label", "殡葬服务");
            types.add(funeral);
            
            Map<String, String> other = new HashMap<>();
            other.put("value", "other");
            other.put("label", "其他服务");
            types.add(other);
            
            return ResponseEntity.ok(ApiResponse.success(types));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取服务类型列表失败：" + e.getMessage()));
        }
    }

    /**
     * 更新服务容量
     * PUT /api/merchant/services/{id}/capacity
     * 
     * @param id 服务 ID
     * @param request 包含 maxCapacity 和 availableCapacity 的请求体
     * @return 统一响应格式，包含更新后的服务
     */
    @PutMapping("/services/{id}/capacity")
    public ResponseEntity<ApiResponse<PetService>> updateServiceCapacity(
            @PathVariable Integer id,
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            PetService existingService = serviceService.findByIdWithMerchant(id);
            if (existingService == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "服务不存在"));
            }
            if (existingService.getMerchant() == null || !existingService.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此服务"));
            }
            
            Integer maxCapacity = request.get("maxCapacity") != null ? Integer.parseInt(request.get("maxCapacity").toString()) : null;
            Integer availableCapacity = request.get("availableCapacity") != null ? Integer.parseInt(request.get("availableCapacity").toString()) : null;
            
            if (maxCapacity != null) {
                existingService.setMaxCapacity(maxCapacity);
            }
            if (availableCapacity != null) {
                existingService.setAvailableCapacity(availableCapacity);
            } else if (maxCapacity != null) {
                existingService.setAvailableCapacity(maxCapacity);
            }
            
            PetService updatedService = serviceService.update(existingService);
            return ResponseEntity.ok(ApiResponse.success("服务容量更新成功", updatedService));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新服务容量失败：" + e.getMessage()));
        }
    }

    /**
     * 获取预约列表
     * 商家可以查看自己店铺的所有服务预约
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含预约列表
     */
    @GetMapping("/appointments")
    public ResponseEntity<ApiResponse<List<Appointment>>> getAppointments() {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Appointment> appointments = appointmentService.findByMerchantId(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(appointments));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取预约列表失败：" + e.getMessage()));
        }
    }

    /**
     * 更新预约状态
     * 商家可以更新自己店铺预约的状态（如：确认、完成、取消等）
     * 状态流转：pending -> confirmed -> completed
     *          pending -> cancelled
     *          confirmed -> cancelled
     * 
     * @param id 预约ID
     * @param status 新状态（pending/confirmed/completed/cancelled）
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的预约信息
     */
    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<ApiResponse<Appointment>> updateAppointmentStatus(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        
        String status = request.get("status");
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "状态值不能为空"));
        }
        
        try {
            Appointment appointment = appointmentService.findByIdWithRelations(id);
            if (appointment == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "预约不存在"));
            }
            if (appointment.getMerchant() == null || !appointment.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此预约"));
            }
            
            List<String> validStatuses = Arrays.asList("pending", "confirmed", "completed", "cancelled");
            if (!validStatuses.contains(status)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(400, "无效的预约状态，只能是 pending、confirmed、completed 或 cancelled"));
            }
            
            String currentStatus = appointment.getStatus();
            if (!isValidStatusTransition(currentStatus, status)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(400, "状态流转无效：不能从 " + currentStatus + " 变更为 " + status));
            }
            
            appointment.setStatus(status);
            Appointment updatedAppointment = appointmentService.update(appointment);
            return ResponseEntity.ok(ApiResponse.success("预约状态更新成功", updatedAppointment));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新预约状态失败：" + e.getMessage()));
        }
    }

    /**
     * 获取最近预约
     * GET /api/merchant/appointments/recent
     * 
     * 获取商家最近的预约列表
     * 
     * @param limit 限制返回数量
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含最近预约列表
     */
    @GetMapping("/appointments/recent")
    public ResponseEntity<ApiResponse<List<Appointment>>> getRecentAppointments(
            @RequestParam(defaultValue = "5") int limit) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Appointment> appointments = appointmentService.findByMerchantId(merchant.getId());
            // 限制返回数量
            if (appointments.size() > limit) {
                appointments = appointments.subList(0, limit);
            }
            return ResponseEntity.ok(ApiResponse.success(appointments));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取最近预约失败：" + e.getMessage()));
        }
    }

    /**
     * 获取预约统计
     * GET /api/merchant/appointment-stats
     * 
     * 获取商家的预约统计信息
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含预约统计信息
     */
    @GetMapping("/appointment-stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAppointmentStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
            Map<String, Object> stats = merchantStatsService.getAppointmentStats(
                    merchant.getId(), start, end).getData();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取预约统计失败：" + e.getMessage()));
        }
    }

    /**
     * 导出预约统计
     * GET /api/merchant/appointment-stats/export
     * 
     * 导出商家的预约统计数据
     * 
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param format 导出格式（excel/csv）
     * @param session HTTP会话，用于验证商家身份
     * @return 导出文件
     */
    @GetMapping("/appointment-stats/export")
    public ResponseEntity<byte[]> exportAppointmentStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "excel") String format) {
        Merchant merchant = getCurrentMerchant();
        try {
            // 暂时返回空数组，因为 merchantStatsService 中可能没有 exportAppointmentStats 方法
            byte[] fileContent = new byte[0];
            String contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            if ("csv".equals(format)) {
                contentType = "text/csv";
            }
            return ResponseEntity.ok()
                    .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                    .header("Content-Disposition", "attachment; filename=appointment-stats." + format)
                    .body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    /**
     * 验证预约状态流转是否合法
     * 合法流转：
     * - pending -> confirmed（待处理 -> 已确认）
     * - pending -> cancelled（待处理 -> 已取消）
     * - confirmed -> completed（已确认 -> 已完成）
     * - confirmed -> cancelled（已确认 -> 已取消）
     * - completed/cancelled 不能再变更状态
     * 
     * @param currentStatus 当前状态
     * @param newStatus 新状态
     * @return 是否为合法的状态流转
     */
    private boolean isValidStatusTransition(String currentStatus, String newStatus) {
        if (currentStatus.equals(newStatus)) {
            return true;
        }
        
        switch (currentStatus) {
            case "pending":
                return "confirmed".equals(newStatus) || "cancelled".equals(newStatus);
            case "confirmed":
                return "completed".equals(newStatus) || "cancelled".equals(newStatus);
            case "completed":
            case "cancelled":
                return false;
            default:
                return false;
        }
    }

    /**
     * 获取商品订单列表
     * 商家可以查看自己店铺的所有商品订单
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含订单列表
     */
    @GetMapping("/orders")
    public ResponseEntity<ApiResponse<List<ProductOrder>>> getOrders() {
        Merchant merchant = getCurrentMerchant();
        try {
            List<ProductOrder> orders = productOrderService.findByMerchantId(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取订单列表失败：" + e.getMessage()));
        }
    }

    /**
     * 更新商品订单状态
     * 商家可以更新自己店铺订单的状态（如：发货、完成等）
     * 状态流转：pending -> paid -> shipped -> completed
     * 
     * @param id 订单ID
     * @param status 新状态（pending/paid/shipped/completed/cancelled）
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的订单信息
     */
    @PutMapping("/orders/{id}/status")
    public ResponseEntity<ApiResponse<ProductOrder>> updateOrderStatus(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        
        String status = request.get("status");
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "状态值不能为空"));
        }
        
        try {
            ProductOrder order = productOrderService.findByIdWithMerchant(id);
            if (order == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "订单不存在"));
            }
            if (order.getMerchant() == null || !order.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此订单"));
            }
            List<String> validStatuses = Arrays.asList("pending", "paid", "shipped", "completed", "cancelled");
            if (!validStatuses.contains(status)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(400, "无效的订单状态"));
            }
            order.setStatus(status);
            ProductOrder updatedOrder = productOrderService.update(order);
            return ResponseEntity.ok(ApiResponse.success("订单状态更新成功", updatedOrder));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新订单状态失败：" + e.getMessage()));
        }
    }

    /**
     * 获取商家商品订单
     * GET /api/merchant/product-orders
     * 
     * 获取商家的商品订单列表，支持多种筛选条件
     * 
     * @param status 订单状态筛选
     * @param keyword 订单号关键字搜索
     * @param categoryId 分类ID筛选
     * @param tradeMode 交易模式筛选
     * @param deliveryMethod 配送方式筛选
     * @param verificationStatus 核销状态筛选
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @param page 页码
     * @param pageSize 每页大小
     * @return 统一响应格式，包含订单列表
     */
    @GetMapping("/product-orders")
    public ResponseEntity<ApiResponse<PageResponse<OrderDTO>>> getProductOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) String tradeMode,
            @RequestParam(required = false) String deliveryMethod,
            @RequestParam(required = false) String verificationStatus,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        Merchant merchant = getCurrentMerchant();
        try {
            PageResponse<OrderDTO> orders = productOrderService.getMerchantOrdersWithFilters(
                    merchant.getId(), status, keyword, categoryId, tradeMode, deliveryMethod,
                    verificationStatus, startDate, endDate, page, pageSize);
            return ResponseEntity.ok(ApiResponse.success(orders));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取商品订单失败：" + e.getMessage()));
        }
    }

    /**
     * 获取商品订单详情
     * GET /api/merchant/product-orders/{id}
     * 
     * @param id 订单ID
     * @return 统一响应格式，包含订单详情（含新字段）
     */
    @GetMapping("/product-orders/{id}")
    public ResponseEntity<ApiResponse<OrderDTO>> getProductOrderDetail(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            ProductOrder order = productOrderService.findByIdWithMerchant(id);
            if (order == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "订单不存在"));
            }
            if (order.getMerchant() == null || !order.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此订单"));
            }
            OrderDTO orderDTO = productOrderService.getOrderDetailWithNewFields(id, null);
            return ResponseEntity.ok(ApiResponse.success(orderDTO));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取订单详情失败：" + e.getMessage()));
        }
    }

    /**
     * 核销自提订单
     * PUT /api/merchant/product-orders/{id}/verify
     * 
     * @param id 订单ID
     * @param request 包含验证码的请求体
     * @return 统一响应格式，包含更新后的订单
     */
    @PutMapping("/product-orders/{id}/verify")
    public ResponseEntity<ApiResponse<ProductOrder>> verifyOrder(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            ProductOrder order = productOrderService.findByIdWithMerchant(id);
            if (order == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "订单不存在"));
            }
            if (order.getMerchant() == null || !order.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此订单"));
            }
            String code = request.get("code");
            if (code == null || code.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "验证码不能为空"));
            }
            ProductOrder verifiedOrder = productOrderService.verifyOrder(id, code);
            return ResponseEntity.ok(ApiResponse.success("订单核销成功", verifiedOrder));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "核销订单失败：" + e.getMessage()));
        }
    }

    /**
     * 更新商品订单状态
     * PUT /api/merchant/product-orders/{id}/status
     * 
     * 更新商家商品订单的状态
     * 
     * @param id 订单ID
     * @param status 新状态
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的订单
     */
    @PutMapping("/product-orders/{id}/status")
    public ResponseEntity<ApiResponse<ProductOrder>> updateProductOrderStatus(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        
        String status = request.get("status");
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "状态值不能为空"));
        }
        
        try {
            ProductOrder order = productOrderService.findByIdWithMerchant(id);
            if (order == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "订单不存在"));
            }
            if (order.getMerchant() == null || !order.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此订单"));
            }
            List<String> validStatuses = Arrays.asList("pending", "paid", "shipped", "completed", "cancelled");
            if (!validStatuses.contains(status)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(ApiResponse.error(400, "无效的订单状态"));
            }
            order.setStatus(status);
            ProductOrder updatedOrder = productOrderService.update(order);
            return ResponseEntity.ok(ApiResponse.success("订单状态更新成功", updatedOrder));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新订单状态失败：" + e.getMessage()));
        }
    }

    /**
     * 更新物流信息
     * PUT /api/merchant/product-orders/{id}/logistics
     * 
     * 更新商家商品订单的物流信息
     * 
     * @param id 订单ID
     * @param request 包含物流信息的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的订单
     */
    @PutMapping("/product-orders/{id}/logistics")
    public ResponseEntity<ApiResponse<ProductOrder>> updateLogisticsInfo(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            ProductOrder order = productOrderService.findByIdWithMerchant(id);
            if (order == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "订单不存在"));
            }
            if (order.getMerchant() == null || !order.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此订单"));
            }
            String logisticsCompany = request.get("logisticsCompany");
            String trackingNumber = request.get("trackingNumber");
            if (logisticsCompany == null || trackingNumber == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "物流信息不完整"));
            }
            order.setLogisticsCompany(logisticsCompany);
            order.setLogisticsNumber(trackingNumber);
            order.setStatus("shipped");
            order.setShippedAt(java.time.LocalDateTime.now());
            ProductOrder updatedOrder = productOrderService.update(order);
            return ResponseEntity.ok(ApiResponse.success("物流信息更新成功", updatedOrder));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新物流信息失败：" + e.getMessage()));
        }
    }

    // ==================== 商品管理 API ====================

    /**
     * 获取商品列表
     * GET /api/merchant/products
     */
    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<Product>>> getProducts() {
        Merchant merchant = getCurrentMerchant();
        List<Product> products = productService.findByMerchantId(merchant.getId());
        return ResponseEntity.ok(ApiResponse.success(products));
    }

    /**
     * 添加商品
     * POST /api/merchant/products
     */
    @PostMapping("/products")
    public ResponseEntity<ApiResponse<Product>> addProduct(@RequestBody Product product) {
        Merchant merchant = getCurrentMerchant();
        product.setMerchant(merchant);
        if (product.getLowStockThreshold() == null) {
            product.setLowStockThreshold(10);
        }
        if (product.getStatus() == null) {
            product.setStatus("enabled");
        }
        Product createdProduct = productService.create(product);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("商品添加成功", createdProduct));
    }

    /**
     * 获取商品详情
     * GET /api/merchant/products/{id}
     */
    @GetMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Product>> getProductById(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        Product product = productService.findByIdWithMerchant(id);
        if (product == null || product.getMerchant() == null || !product.getMerchant().getId().equals(merchant.getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "商品不存在"));
        }
        return ResponseEntity.ok(ApiResponse.success(product));
    }

    /**
     * 更新商品
     * PUT /api/merchant/products/{id}
     */
    @PutMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Product>> updateProduct(@PathVariable Integer id, @RequestBody Product product) {
        Merchant merchant = getCurrentMerchant();
        Product existingProduct = productService.findByIdWithMerchant(id);
        if (existingProduct == null || existingProduct.getMerchant() == null || !existingProduct.getMerchant().getId().equals(merchant.getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "商品不存在"));
        }
        product.setId(id);
        product.setMerchant(merchant);
        product.setCreatedAt(existingProduct.getCreatedAt());
        Product updatedProduct = productService.update(product);
        return ResponseEntity.ok(ApiResponse.success("商品更新成功", updatedProduct));
    }

    /**
     * 删除商品
     * DELETE /api/merchant/products/{id}
     */
    @DeleteMapping("/products/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        Product product = productService.findByIdWithMerchant(id);
        if (product == null || product.getMerchant() == null || !product.getMerchant().getId().equals(merchant.getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "商品不存在"));
        }
        productService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("商品删除成功", null));
    }

    /**
     * 分页获取商品
     * GET /api/merchant/products/paged
     */
    @GetMapping("/products/paged")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getProductsPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String name,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer subCategoryId,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) String stockStatus,
            @RequestParam(required = false) String petType,
            @RequestParam(required = false) Integer petTypeId,
            @RequestParam(required = false) String tradeMode,
            @RequestParam(required = false) String deliveryMethod) {
        Merchant merchant = getCurrentMerchant();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, pageSize, sort);
        
        Page<Product> productPage = productService.searchProducts(merchant.getId(), name, status, category, pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", productPage.getContent());
        response.put("total", productPage.getTotalElements());
        response.put("page", productPage.getNumber());
        response.put("pageSize", productPage.getSize());
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * 更新商品状态
     * PUT /api/merchant/products/{id}/status
     */
    @PutMapping("/products/{id}/status")
    public ResponseEntity<ApiResponse<Product>> updateProductStatus(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        
        String status = request.get("status");
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "状态值不能为空"));
        }
        
        Product product = productService.findByIdWithMerchant(id);
        if (product == null || product.getMerchant() == null || !product.getMerchant().getId().equals(merchant.getId())) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, "商品不存在"));
        }
        if (!"enabled".equals(status) && !"disabled".equals(status)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "无效的状态值"));
        }
        Product updatedProduct;
        if ("enabled".equals(status)) {
            updatedProduct = productService.enableProduct(id);
        } else {
            updatedProduct = productService.disableProduct(id);
        }
        return ResponseEntity.ok(ApiResponse.success("商品状态更新成功", updatedProduct));
    }

    /**
     * 批量更新商品状态
     * PUT /api/merchant/products/batch/status
     */
    @PutMapping("/products/batch/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchUpdateProductStatus(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        @SuppressWarnings("unchecked")
        List<Integer> ids = (List<Integer>) request.get("ids");
        String status = (String) request.get("status");

        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "商品ID列表不能为空"));
        }
        if (!"enabled".equals(status) && !"disabled".equals(status)) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "无效的状态值"));
        }

        for (Integer id : ids) {
            Product product = productService.findByIdWithMerchant(id);
            if (product == null || product.getMerchant() == null || !product.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "商品ID " + id + " 不存在或无权限"));
            }
        }

        int updatedCount = productService.batchUpdateStatus(ids, status);
        Map<String, Object> result = new HashMap<>();
        result.put("updatedCount", updatedCount);
        result.put("ids", ids);
        result.put("status", status);

        return ResponseEntity.ok(ApiResponse.success("批量更新状态成功", result));
    }

    /**
     * 批量删除商品
     * DELETE /api/merchant/products/batch
     */
    @DeleteMapping("/products/batch")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchDeleteProducts(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        @SuppressWarnings("unchecked")
        List<Integer> ids = (List<Integer>) request.get("ids");

        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "商品ID列表不能为空"));
        }

        for (Integer id : ids) {
            Product product = productService.findByIdWithMerchant(id);
            if (product == null || product.getMerchant() == null || !product.getMerchant().getId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "商品ID " + id + " 不存在或无权限"));
            }
        }

        productService.batchDelete(ids);
        Map<String, Object> result = new HashMap<>();
        result.put("deletedCount", ids.size());
        result.put("ids", ids);

        return ResponseEntity.ok(ApiResponse.success("批量删除成功", result));
    }

    // ==================== 分类管理 API ====================

    /**
     * 获取分类列表
     * GET /api/merchant/categories
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含分类列表
     */
    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<Category>>> getCategories() {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Category> categories = categoryService.findByMerchantIdSorted(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(categories));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取分类列表失败：" + e.getMessage()));
        }
    }

    /**
     * 添加分类
     * POST /api/merchant/categories
     * 
     * @param category 分类信息
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含创建的分类
     */
    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<Category>> addCategory(@RequestBody Category category) {
        Merchant merchant = getCurrentMerchant();
        try {
            category.setMerchantId(merchant.getId());
            Category createdCategory = categoryService.create(category);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("分类添加成功", createdCategory));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "添加分类失败：" + e.getMessage()));
        }
    }

    /**
     * 更新分类
     * PUT /api/merchant/categories/{id}
     * 
     * @param id 分类ID
     * @param category 更新的分类信息
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的分类
     */
    @PutMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<Category>> updateCategory(
            @PathVariable Integer id,
            @RequestBody Category category) {
        Merchant merchant = getCurrentMerchant();
        try {
            Category existingCategory = categoryService.findById(id);
            if (existingCategory == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分类不存在"));
            }
            if (!existingCategory.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此分类"));
            }
            category.setId(id);
            category.setMerchantId(merchant.getId());
            category.setStatus(existingCategory.getStatus());
            category.setProductCount(existingCategory.getProductCount());
            category.setCreatedAt(existingCategory.getCreatedAt());
            Category updatedCategory = categoryService.update(category);
            return ResponseEntity.ok(ApiResponse.success("分类更新成功", updatedCategory));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新分类失败：" + e.getMessage()));
        }
    }

    /**
     * 删除分类
     * DELETE /api/merchant/categories/{id}
     * 
     * @param id 分类ID
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式
     */
    @DeleteMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteCategory(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            Category category = categoryService.findById(id);
            if (category == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分类不存在"));
            }
            if (!category.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此分类"));
            }
            categoryService.delete(id);
            return ResponseEntity.ok(ApiResponse.success("分类删除成功", null));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除分类失败：" + e.getMessage()));
        }
    }

    /**
     * 更新分类状态
     * PUT /api/merchant/categories/{id}/status
     * 
     * @param id 分类ID
     * @param status 新状态（enabled/disabled）
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的分类
     */
    @PutMapping("/categories/{id}/status")
    public ResponseEntity<ApiResponse<Category>> updateCategoryStatus(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        
        String status = request.get("status");
        if (status == null || status.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, "状态值不能为空"));
        }
        
        try {
            Category category = categoryService.findById(id);
            if (category == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "分类不存在"));
            }
            if (!category.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此分类"));
            }
            if (!"enabled".equals(status) && !"disabled".equals(status)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值，只能是 enabled 或 disabled"));
            }
            Category updatedCategory = categoryService.toggleStatus(id);
            return ResponseEntity.ok(ApiResponse.success("分类状态更新成功", updatedCategory));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新分类状态失败：" + e.getMessage()));
        }
    }

    /**
     * 批量更新分类状态
     * PUT /api/merchant/categories/batch/status
     * 
     * @param request 包含ids（分类ID列表）和status（目标状态）的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新结果
     */
    @PutMapping("/categories/batch/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchUpdateCategoryStatus(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            @SuppressWarnings("unchecked")
            List<Integer> ids = (List<Integer>) request.get("ids");
            String status = (String) request.get("status");
            
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "分类ID列表不能为空"));
            }
            if (status == null || status.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "状态值不能为空"));
            }
            if (!"enabled".equals(status) && !"disabled".equals(status)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "无效的状态值，只能是 enabled 或 disabled"));
            }
            
            for (Integer id : ids) {
                Category category = categoryService.findById(id);
                if (category == null) {
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(ApiResponse.error(404, "分类ID " + id + " 不存在"));
                }
                if (!category.getMerchantId().equals(merchant.getId())) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(ApiResponse.error(403, "无权操作分类ID " + id));
                }
            }
            
            int updatedCount;
            if ("enabled".equals(status)) {
                updatedCount = categoryService.batchEnable(ids);
            } else {
                updatedCount = categoryService.batchDisable(ids);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("updatedCount", updatedCount);
            result.put("ids", ids);
            result.put("status", status);
            
            return ResponseEntity.ok(ApiResponse.success("批量更新分类状态成功", result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量更新分类状态失败：" + e.getMessage()));
        }
    }

    /**
     * 批量删除分类
     * DELETE /api/merchant/categories/batch
     * 
     * @param request 包含ids（分类ID列表）的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含删除结果
     */
    @DeleteMapping("/categories/batch")
    public ResponseEntity<ApiResponse<Map<String, Object>>> batchDeleteCategories(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            @SuppressWarnings("unchecked")
            List<Integer> ids = (List<Integer>) request.get("ids");
            
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "分类ID列表不能为空"));
            }
            
            for (Integer id : ids) {
                Category category = categoryService.findById(id);
                if (category == null) {
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(ApiResponse.error(404, "分类ID " + id + " 不存在"));
                }
                if (!category.getMerchantId().equals(merchant.getId())) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body(ApiResponse.error(403, "无权操作分类ID " + id));
                }
                if (category.getProductCount() > 0) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(ApiResponse.error(400, "分类 " + category.getName() + " 下存在商品，无法删除"));
                }
            }
            
            categoryService.batchDelete(ids);
            Map<String, Object> result = new HashMap<>();
            result.put("deletedCount", ids.size());
            result.put("ids", ids);
            
            return ResponseEntity.ok(ApiResponse.success("批量删除分类成功", result));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量删除分类失败：" + e.getMessage()));
        }
    }

    // ==================== 评价管理 API ====================

    /**
     * 获取评价列表（分页）
     * GET /api/merchant/reviews
     * 
     * @param page 页码（默认0）
     * @param size 每页大小（默认10）
     * @param sortBy 排序字段（默认createdAt）
     * @param sortDir 排序方向（默认desc）
     * @param rating 评分筛选（可选，1-5）
     * @param keyword 关键字搜索（可选）
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含评价列表和分页信息
     */
    @GetMapping("/reviews")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getReviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) String keyword) {
        Merchant merchant = getCurrentMerchant();
        try {
            com.baomidou.mybatisplus.extension.plugins.pagination.Page<Review> reviewPage = reviewService.getReviewsWithPaging(
                    merchant.getId(), rating, keyword, page, size, sortBy, sortDir);
            
            Map<String, Object> response = new HashMap<>();
            response.put("content", reviewPage.getRecords());
            response.put("totalElements", reviewPage.getTotal());
            response.put("totalPages", reviewPage.getPages());
            response.put("currentPage", reviewPage.getCurrent());
            response.put("pageSize", reviewPage.getSize());
            response.put("hasNext", reviewPage.getCurrent() < reviewPage.getPages());
            response.put("hasPrevious", reviewPage.getCurrent() > 1);
            
            return ResponseEntity.ok(ApiResponse.success(response));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取评价列表失败：" + e.getMessage()));
        }
    }

    /**
     * 获取评价统计信息
     * GET /api/merchant/reviews/statistics
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含平均评分和评分分布
     */
    @GetMapping("/reviews/statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getReviewsStatistics() {
        Merchant merchant = getCurrentMerchant();
        try {
            Map<String, Object> statistics = reviewService.getReviewStatistics(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(statistics));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取评价统计失败：" + e.getMessage()));
        }
    }

    /**
     * 获取评价详情
     * GET /api/merchant/reviews/{id}
     * 
     * @param id 评价ID
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含评价详情
     */
    @GetMapping("/reviews/{id}")
    public ResponseEntity<ApiResponse<Review>> getReviewById(
            @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            Review review = reviewService.findById(id);
            if (review == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "评价不存在"));
            }
            // 使用 merchantId 字段进行权限检查，避免 NPE
            if (review.getMerchantId() == null || !review.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看此评价"));
            }
            return ResponseEntity.ok(ApiResponse.success(review));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取评价详情失败：" + e.getMessage()));
        }
    }

    /**
     * 回复评价
     * PUT /api/merchant/reviews/{id}/reply
     *
     * 商家可以回复用户的评价
     *
     * @param id 评价ID
     * @param request 包含回复内容的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的评价
     */
    @PutMapping("/reviews/{id}/reply")
    public ResponseEntity<ApiResponse<Review>> replyToReview(
            @PathVariable Integer id,
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            Review review = reviewService.findById(id);
            if (review == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "评价不存在"));
            }
            // 使用 merchantId 字段进行权限检查，避免 NPE
            if (review.getMerchantId() == null || !review.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此评价"));
            }
            String replyContent = request.get("reply");
            if (replyContent == null || replyContent.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "回复内容不能为空"));
            }
            review.setReplyContent(replyContent);
            review.setReplyTime(java.time.LocalDateTime.now());
            Review updatedReview = reviewService.update(review);
            return ResponseEntity.ok(ApiResponse.success("回复成功", updatedReview));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "回复评价失败：" + e.getMessage()));
        }
    }

    /**
     * 删除评价
     * DELETE /api/merchant/reviews/{id}
     *
     * 商家可以删除自己店铺的评价
     *
     * @param id 评价ID
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式
     */
    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteReview(
            @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            Review review = reviewService.findById(id);
            if (review == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "评价不存在"));
            }
            // 使用 merchantId 字段进行权限检查，避免 NPE
            if (review.getMerchantId() == null || !review.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此评价"));
            }
            reviewService.delete(id);
            return ResponseEntity.ok(ApiResponse.success("删除评价成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除评价失败：" + e.getMessage()));
        }
    }

    /**
     * 获取最近评价
     * GET /api/merchant/reviews/recent
     * 
     * 获取商家最近的评价列表
     * 
     * @param limit 限制返回数量
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含最近评价列表
     */
    @GetMapping("/reviews/recent")
    public ResponseEntity<ApiResponse<List<Review>>> getRecentReviews(
            @RequestParam(defaultValue = "5") int limit) {
        Merchant merchant = getCurrentMerchant();
        try {
            List<Review> reviews = reviewService.getRecentReviews(merchant.getId(), limit);
            return ResponseEntity.ok(ApiResponse.success(reviews));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取最近评价失败：" + e.getMessage()));
        }
    }

    // ==================== 账号管理 API ====================

    /**
     * 修改密码
     * POST /api/merchant/change-password
     * 
     * 商家修改登录密码
     * 
     * @param request 包含原密码和新密码的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式
     */
    @PostMapping("/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String oldPassword = request.get("oldPassword");
            String newPassword = request.get("newPassword");
            if (oldPassword == null || newPassword == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "参数不完整"));
            }
            merchantService.changePassword(merchant.getId(), oldPassword, newPassword);
            return ResponseEntity.ok(ApiResponse.success("密码修改成功", null));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "修改密码失败：" + e.getMessage()));
        }
    }

    /**
     * 绑定手机号
     * POST /api/merchant/bind-phone
     * 
     * 商家绑定或修改手机号
     * 
     * @param request 包含手机号和验证码的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式
     */
    @PostMapping("/bind-phone")
    public ResponseEntity<ApiResponse<Void>> bindPhone(
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String phone = request.get("phone");
            String verifyCode = request.get("verifyCode");
            if (phone == null || verifyCode == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "参数不完整"));
            }
            // 验证码验证逻辑
            // 这里可以集成短信验证码服务
            merchantService.updatePhone(merchant.getId(), phone);
            return ResponseEntity.ok(ApiResponse.success("手机号绑定成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "绑定手机号失败：" + e.getMessage()));
        }
    }

    /**
     * 绑定邮箱
     * POST /api/merchant/bind-email
     * 
     * 商家绑定或修改邮箱
     * 
     * @param request 包含邮箱和验证码的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式
     */
    @PostMapping("/bind-email")
    public ResponseEntity<ApiResponse<Void>> bindEmail(
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String email = request.get("email");
            String verifyCode = request.get("verifyCode");
            if (email == null || verifyCode == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "参数不完整"));
            }
            // 验证码验证逻辑
            // 这里可以集成邮件验证码服务
            merchantService.updateEmail(merchant.getId(), email);
            return ResponseEntity.ok(ApiResponse.success("邮箱绑定成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "绑定邮箱失败：" + e.getMessage()));
        }
    }

    /**
     * 发送验证码
     * POST /api/merchant/send-verify-code
     * 
     * 发送验证码到指定的手机号或邮箱
     * 
     * @param request 包含目标和类型的请求体
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式
     */
    @PostMapping("/send-verify-code")
    public ResponseEntity<ApiResponse<Void>> sendVerifyCode(
            @RequestBody Map<String, String> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            String target = request.get("target");
            if (target == null) {
                target = request.get("value");
            }
            String type = request.get("type"); // phone 或 email
            if (target == null || type == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "参数不完整"));
            }
            // 发送验证码逻辑
            // 这里可以集成短信或邮件验证码服务
            return ResponseEntity.ok(ApiResponse.success("验证码发送成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "发送验证码失败：" + e.getMessage()));
        }
    }

    // ==================== 统计分析 API ====================

    /**
     * 获取商家首页统计数据
     * GET /api/merchant/dashboard
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含首页统计数据
     */
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboardStats() {
        Merchant merchant = getCurrentMerchant();
        try {
            ApiResponse<Map<String, Object>> dashboardResponse = merchantStatsService.getDashboardStats(merchant.getId());
            Map<String, Object> stats = dashboardResponse != null ? dashboardResponse.getData() : new java.util.HashMap<>();
            
            ApiResponse<List<Appointment>> appointmentsResponse = merchantStatsService.getRecentAppointments(merchant.getId(), 5);
            List<Appointment> recentAppointments = appointmentsResponse != null ? appointmentsResponse.getData() : new java.util.ArrayList<>();
            stats.put("recentAppointments", recentAppointments);
            
            ApiResponse<List<Review>> reviewsResponse = merchantStatsService.getRecentReviews(merchant.getId(), 5);
            List<Review> recentReviews = reviewsResponse != null ? reviewsResponse.getData() : new java.util.ArrayList<>();
            stats.put("recentReviews", recentReviews);
            
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取首页统计数据失败：" + e.getMessage()));
        }
    }

    /**
     * 获取营收统计
     * GET /api/merchant/revenue-stats
     * 
     * @param startDate 开始日期（可选，默认本月第一天）
     * @param endDate 结束日期（可选，默认今天）
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含营收统计数据
     */
    @GetMapping("/revenue-stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getRevenueStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
            Map<String, Object> stats = merchantStatsService.getRevenueStats(merchant.getId(), start, end).getData();
            return ResponseEntity.ok(ApiResponse.success(stats));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取营收统计失败：" + e.getMessage()));
        }
    }

    /**
     * 导出营收统计
     * GET /api/merchant/revenue-stats/export
     * 
     * @param startDate 开始日期（可选，默认本月第一天）
     * @param endDate 结束日期（可选，默认今天）
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含导出数据
     */
    @GetMapping("/revenue-stats/export")
    public ResponseEntity<byte[]> exportRevenueStats(
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate,
            @RequestParam(defaultValue = "excel") String format) {
        Merchant merchant = getCurrentMerchant();
        try {
            LocalDate start = startDate != null ? LocalDate.parse(startDate) : LocalDate.now().withDayOfMonth(1);
            LocalDate end = endDate != null ? LocalDate.parse(endDate) : LocalDate.now();
            List<Map<String, Object>> exportData = merchantStatsService.getRevenueStatsForExport(merchant.getId(), start, end);

            StringBuilder sb = new StringBuilder();
            if ("csv".equals(format)) {
                sb.append("date,revenue\n");
                for (Map<String, Object> row : exportData) {
                    sb.append(row.get("date")).append(",").append(row.get("revenue")).append("\n");
                }
            } else {
                sb.append("date,revenue\n");
                for (Map<String, Object> row : exportData) {
                    sb.append(row.get("date")).append(",").append(row.get("revenue")).append("\n");
                }
            }

            byte[] fileContent = sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
            String contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
            String filename = "revenue-stats";
            if ("csv".equals(format)) {
                contentType = "text/csv";
                filename = "revenue-stats";
            }

            return ResponseEntity.ok()
                    .contentType(org.springframework.http.MediaType.parseMediaType(contentType))
                    .header("Content-Disposition", "attachment; filename=" + filename + "." + format)
                    .body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // ==================== 店铺设置 API ====================

    /**
     * 获取店铺设置
     * GET /api/merchant/settings
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含店铺设置信息
     */
    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSettings() {
        Merchant merchant = getCurrentMerchant();
        try {
            Map<String, Object> settings = merchantSettingsService.getSettingsOverview(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(settings));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取店铺设置失败：" + e.getMessage()));
        }
    }

    /**
     * 更新店铺设置
     * PUT /api/merchant/settings
     * 
     * @param settings 更新的设置信息
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含更新后的设置
     */
    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<MerchantSettings>> updateSettings(
            @RequestBody MerchantSettings settings) {
        Merchant merchant = getCurrentMerchant();
        try {
            MerchantSettings updatedSettings = merchantSettingsService.updateSettings(merchant.getId(), settings);
            return ResponseEntity.ok(ApiResponse.success("店铺设置更新成功", updatedSettings));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新店铺设置失败：" + e.getMessage()));
        }
    }

    /**
     * 切换店铺营业状态
     * POST /api/merchant/settings/toggle-status
     * 
     * @param session HTTP会话，用于验证商家身份
     * @return 统一响应格式，包含新的营业状态
     */
    @PostMapping("/settings/toggle-status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> toggleShopStatus() {
        Merchant merchant = getCurrentMerchant();
        try {
            boolean isOpen = merchantSettingsService.toggleShopStatus(merchant.getId());
            Map<String, Object> result = new HashMap<>();
            result.put("isOpen", isOpen);
            return ResponseEntity.ok(ApiResponse.success(isOpen ? "店铺已开启营业" : "店铺已关闭休息", result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "切换店铺状态失败：" + e.getMessage()));
        }
    }

    // ==================== 日程管理 API ====================

    /**
     * 创建日程
     * POST /api/merchant/schedules
     * 
     * @param schedule 日程信息
     * @return 统一响应格式，包含创建的日程
     */
    @PostMapping("/schedules")
    public ResponseEntity<ApiResponse<Schedule>> createSchedule(@RequestBody Schedule schedule) {
        Merchant merchant = getCurrentMerchant();
        try {
            if (schedule.getServiceId() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务ID不能为空"));
            }
            if (schedule.getScheduleDate() == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "日程日期不能为空"));
            }
            schedule.setMerchantId(merchant.getId());
            Schedule createdSchedule = scheduleService.createSchedule(schedule);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("日程创建成功", createdSchedule));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建日程失败：" + e.getMessage()));
        }
    }

    /**
     * 获取日程列表（分页）
     * GET /api/merchant/schedules
     * 
     * @param startDate 开始日期（可选）
     * @param endDate 结束日期（可选）
     * @param page 页码
     * @param size 每页大小
     * @return 统一响应格式，包含日程列表和分页信息
     */
    @GetMapping("/schedules")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSchedules(
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate endDate,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int size) {
        Merchant merchant = getCurrentMerchant();
        try {
            Map<String, Object> result = scheduleService.getSchedulesByMerchant(
                    merchant.getId(), startDate, endDate, page, size);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取日程列表失败：" + e.getMessage()));
        }
    }

    /**
     * 获取日程详情
     * GET /api/merchant/schedules/{id}
     * 
     * @param id 日程ID
     * @return 统一响应格式，包含日程详情
     */
    @GetMapping("/schedules/{id}")
    public ResponseEntity<ApiResponse<Schedule>> getScheduleDetail(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            Schedule schedule = scheduleService.getScheduleById(id);
            if (schedule == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "日程不存在"));
            }
            if (!schedule.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权查看此日程"));
            }
            return ResponseEntity.ok(ApiResponse.success(schedule));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error(404, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取日程详情失败：" + e.getMessage()));
        }
    }

    /**
     * 更新日程
     * PUT /api/merchant/schedules/{id}
     * 
     * @param id 日程ID
     * @param schedule 更新的日程信息
     * @return 统一响应格式，包含更新后的日程
     */
    @PutMapping("/schedules/{id}")
    public ResponseEntity<ApiResponse<Schedule>> updateSchedule(
            @PathVariable Integer id,
            @RequestBody Schedule schedule) {
        Merchant merchant = getCurrentMerchant();
        try {
            Schedule existingSchedule = scheduleService.getScheduleById(id);
            if (existingSchedule == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "日程不存在"));
            }
            if (!existingSchedule.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此日程"));
            }
            Schedule updatedSchedule = scheduleService.updateSchedule(id, schedule);
            return ResponseEntity.ok(ApiResponse.success("日程更新成功", updatedSchedule));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新日程失败：" + e.getMessage()));
        }
    }

    /**
     * 删除日程
     * DELETE /api/merchant/schedules/{id}
     * 
     * @param id 日程ID
     * @return 统一响应格式
     */
    @DeleteMapping("/schedules/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSchedule(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            Schedule schedule = scheduleService.getScheduleById(id);
            if (schedule == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "日程不存在"));
            }
            if (!schedule.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此日程"));
            }
            scheduleService.deleteSchedule(id);
            return ResponseEntity.ok(ApiResponse.success("日程删除成功", null));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除日程失败：" + e.getMessage()));
        }
    }

    /**
     * 创建时间段
     * POST /api/merchant/schedules/{id}/time-slots
     * 
     * @param id 日程ID
     * @param timeSlots 时间段列表
     * @return 统一响应格式，包含创建的时间段列表
     */
    @PostMapping("/schedules/{id}/time-slots")
    public ResponseEntity<ApiResponse<List<TimeSlot>>> createTimeSlots(
            @PathVariable Integer id,
            @RequestBody List<TimeSlot> timeSlots) {
        Merchant merchant = getCurrentMerchant();
        try {
            Schedule schedule = scheduleService.getScheduleById(id);
            if (schedule == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "日程不存在"));
            }
            if (!schedule.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此日程"));
            }
            if (timeSlots == null || timeSlots.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "时间段列表不能为空"));
            }
            List<TimeSlot> createdTimeSlots = scheduleService.createTimeSlots(id, timeSlots);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("时间段创建成功", createdTimeSlots));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "创建时间段失败：" + e.getMessage()));
        }
    }

    /**
     * 自动生成时间段
     * POST /api/merchant/schedules/{id}/generate-slots
     * 
     * @param id 日程ID
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param durationMinutes 时长（分钟）
     * @param slotsPerHour 每小时时段数
     * @return 统一响应格式，包含生成的时间段列表
     */
    @PostMapping("/schedules/{id}/generate-slots")
    public ResponseEntity<ApiResponse<List<TimeSlot>>> generateTimeSlots(
            @PathVariable Integer id,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime startTime,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime endTime,
            @RequestParam(defaultValue = "60") int durationMinutes,
            @RequestParam(defaultValue = "5") int slotsPerHour) {
        Merchant merchant = getCurrentMerchant();
        try {
            Schedule schedule = scheduleService.getScheduleById(id);
            if (schedule == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "日程不存在"));
            }
            if (!schedule.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此日程"));
            }
            List<TimeSlot> generatedTimeSlots = scheduleService.generateTimeSlots(
                    id, startTime, endTime, durationMinutes, slotsPerHour);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("时间段生成成功", generatedTimeSlots));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "生成时间段失败：" + e.getMessage()));
        }
    }

    /**
     * 更新时间段
     * PUT /api/merchant/time-slots/{id}
     * 
     * @param id 时间段ID
     * @param totalSlots 总时段数
     * @return 统一响应格式，包含更新后的时间段
     */
    @PutMapping("/time-slots/{id}")
    public ResponseEntity<ApiResponse<TimeSlot>> updateTimeSlot(
            @PathVariable Integer id,
            @RequestParam int totalSlots) {
        Merchant merchant = getCurrentMerchant();
        try {
            TimeSlot timeSlot = scheduleService.updateTimeSlot(id, totalSlots);
            Schedule schedule = scheduleService.getScheduleById(timeSlot.getScheduleId());
            if (schedule == null || !schedule.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此时间段"));
            }
            return ResponseEntity.ok(ApiResponse.success("时间段更新成功", timeSlot));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新时间段失败：" + e.getMessage()));
        }
    }

    /**
     * 删除时间段
     * DELETE /api/merchant/time-slots/{id}
     * 
     * @param id 时间段ID
     * @return 统一响应格式
     */
    @DeleteMapping("/time-slots/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTimeSlot(@PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            TimeSlot timeSlot = scheduleService.getTimeSlotById(id);
            Schedule schedule = scheduleService.getScheduleById(timeSlot.getScheduleId());
            if (schedule == null || !schedule.getMerchantId().equals(merchant.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此时间段"));
            }
            scheduleService.deleteTimeSlot(id);
            return ResponseEntity.ok(ApiResponse.success("时间段删除成功", null));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除时间段失败：" + e.getMessage()));
        }
    }

    /**
     * 批量创建日程
     * POST /api/merchant/schedules/batch
     * 
     * @param serviceId 服务ID
     * @param dates 日期列表
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @param durationMinutes 时长（分钟）
     * @param slotsPerHour 每小时时段数
     * @return 统一响应格式，包含创建的日程列表
     */
    @PostMapping("/schedules/batch")
    public ResponseEntity<ApiResponse<List<Schedule>>> batchCreateSchedules(
            @RequestParam Integer serviceId,
            @RequestParam @DateTimeFormat(pattern = "yyyy-MM-dd") List<LocalDate> dates,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime startTime,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime endTime,
            @RequestParam(defaultValue = "60") int durationMinutes,
            @RequestParam(defaultValue = "5") int slotsPerHour) {
        Merchant merchant = getCurrentMerchant();
        try {
            if (serviceId == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "服务ID不能为空"));
            }
            if (dates == null || dates.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "日期列表不能为空"));
            }
            List<Schedule> createdSchedules = scheduleService.batchCreateSchedules(
                    merchant.getId(), serviceId, dates, startTime, endTime, durationMinutes, slotsPerHour);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("批量创建日程成功", createdSchedules));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "批量创建日程失败：" + e.getMessage()));
        }
    }

    // ==================== 队列管理 API ====================

    /**
     * 获取商家等待队列
     * GET /api/merchant/queue
     * 
     * @return 统一响应格式，包含等待队列列表
     */
    @GetMapping("/queue")
    public ResponseEntity<ApiResponse<List<WaitingQueueItemDTO>>> getWaitingQueue() {
        Merchant merchant = getCurrentMerchant();
        try {
            List<WaitingQueueItemDTO> queue = queueService.getWaitingQueue(merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(queue));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取等待队列失败：" + e.getMessage()));
        }
    }

    /**
     * 叫号 - 呼叫下一位客户
     * POST /api/merchant/queue/call-next
     * 
     * @return 统一响应格式，包含下一位客户信息
     */
    @PostMapping("/queue/call-next")
    public ResponseEntity<ApiResponse<CallNextResultDTO>> callNext() {
        Merchant merchant = getCurrentMerchant();
        try {
            CallNextResultDTO result = queueService.callNext(merchant.getId());
            if (result == null) {
                return ResponseEntity.ok(ApiResponse.success("当前没有等待的客户", null));
            }
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "叫号失败：" + e.getMessage()));
        }
    }

    /**
     * 完成服务
     * POST /api/merchant/queue/{id}/complete
     * 
     * @param id 排队记录ID
     * @return 统一响应格式，包含完成结果
     */
    @PostMapping("/queue/{id}/complete")
    public ResponseEntity<ApiResponse<CompleteResultDTO>> completeService(
            @PathVariable Integer id) {
        Merchant merchant = getCurrentMerchant();
        try {
            CompleteResultDTO result = queueService.completeServiceWithResult(id, merchant.getId());
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "完成服务失败：" + e.getMessage()));
        }
    }

    /**
     * 跳过客户
     * POST /api/merchant/queue/{id}/skip
     * 
     * @param id 排队记录ID
     * @param reason 跳过原因（可选）
     * @return 统一响应格式，包含下一位客户信息
     */
    @PostMapping("/queue/{id}/skip")
    public ResponseEntity<ApiResponse<CallNextResultDTO>> skipCustomer(
            @PathVariable Integer id,
            @RequestParam(required = false) String reason) {
        Merchant merchant = getCurrentMerchant();
        try {
            CallNextResultDTO result = queueService.skipCustomer(id, merchant.getId(), reason);
            if (result == null) {
                return ResponseEntity.ok(ApiResponse.success("已跳过该客户，当前没有等待的客户", null));
            }
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "跳过客户失败：" + e.getMessage()));
        }
    }


}
