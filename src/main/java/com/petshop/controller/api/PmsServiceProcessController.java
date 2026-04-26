package com.petshop.controller.api;

import com.petshop.dto.*;
import com.petshop.entity.pms.PmsServiceException;
import com.petshop.entity.pms.PmsServiceFeedback;
import com.petshop.entity.pms.PmsServiceImprovement;
import com.petshop.entity.pms.PmsServiceQualityCheck;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.UnauthorizedException;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.security.model.MerchantUserDetails;
import com.petshop.service.pms.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/merchant/pms")
public class PmsServiceProcessController {

    @Autowired
    private PmsServiceRecordService serviceRecordService;
    
    @Autowired
    private PmsServiceFeedbackService feedbackService;
    
    @Autowired
    private PmsServiceQualityService qualityService;
    
    @Autowired
    private PmsServiceExceptionService exceptionService;
    
    @Autowired
    private PmsServiceImprovementService improvementService;
    
    @Autowired
    private PmsServiceProcessService processService;

    private Integer getCurrentMerchantId() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new UnauthorizedException("未授权访问，请先登录");
        }
        
        Object principal = authentication.getPrincipal();
        if (principal instanceof MerchantUserDetails) {
            MerchantUserDetails userDetails = (MerchantUserDetails) principal;
            return userDetails.getMerchantId();
        }
        
        throw new UnauthorizedException("用户类型不正确");
    }

    // ==================== 服务记录管理 API ====================

    /**
     * 获取服务记录列表
     * GET /api/merchant/pms/service-records
     */
    @GetMapping("/service-records")
    @RequirePermission(value = {"pms:record:list"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getServiceRecords(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String keyword) {
        
        Integer merchantId = getCurrentMerchantId();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<ServiceRecordDTO> result = serviceRecordService.list(merchantId, status, keyword, pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", result.getContent());
        response.put("total", result.getTotalElements());
        response.put("page", result.getNumber());
        response.put("pageSize", result.getSize());
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * 创建服务记录
     * POST /api/merchant/pms/service-records
     */
    @PostMapping("/service-records")
    @RequirePermission(value = {"pms:record:create"}, roles = {"owner", "manager", "staff"})
    public ResponseEntity<ApiResponse<ServiceRecordDTO>> createServiceRecord(
            @RequestBody ServiceRecordCreateRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        ServiceRecordDTO record = serviceRecordService.create(request, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("服务记录创建成功", record));
    }

    /**
     * 获取服务记录详情
     * GET /api/merchant/pms/service-records/{id}
     */
    @GetMapping("/service-records/{id}")
    @RequirePermission(value = {"pms:record:view"}, roles = {"owner", "manager", "staff"})
    public ResponseEntity<ApiResponse<ServiceRecordDTO>> getServiceRecordDetail(@PathVariable Integer id) {
        Integer merchantId = getCurrentMerchantId();
        ServiceRecordDTO record = serviceRecordService.getById(id, merchantId);
        return ResponseEntity.ok(ApiResponse.success(record));
    }

    /**
     * 更新服务记录
     * PUT /api/merchant/pms/service-records/{id}
     */
    @PutMapping("/service-records/{id}")
    @RequirePermission(value = {"pms:record:update"}, roles = {"owner", "manager", "staff"})
    public ResponseEntity<ApiResponse<ServiceRecordDTO>> updateServiceRecord(
            @PathVariable Integer id,
            @RequestBody ServiceRecordUpdateRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        ServiceRecordDTO record = serviceRecordService.update(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("服务记录更新成功", record));
    }

    /**
     * 添加服务反馈
     * POST /api/merchant/pms/service-records/{id}/feedback
     */
    @PostMapping("/service-records/{id}/feedback")
    @RequirePermission(value = {"pms:feedback:create"}, roles = {"owner", "manager", "staff"})
    public ResponseEntity<ApiResponse<PmsServiceFeedback>> addServiceFeedback(
            @PathVariable Integer id,
            @RequestBody ServiceFeedbackRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        MerchantUserDetails userDetails = (MerchantUserDetails) authentication.getPrincipal();
        Integer userId = userDetails.getId();
        
        PmsServiceFeedback feedback = feedbackService.create(id, request, merchantId, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("反馈添加成功", feedback));
    }

    /**
     * 获取质量检查结果
     * GET /api/merchant/pms/service-records/{id}/quality
     */
    @GetMapping("/service-records/{id}/quality")
    @RequirePermission(value = {"pms:quality:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<List<PmsServiceQualityCheck>>> getQualityChecks(@PathVariable Integer id) {
        Integer merchantId = getCurrentMerchantId();
        List<PmsServiceQualityCheck> checks = qualityService.listByRecordId(id, merchantId);
        return ResponseEntity.ok(ApiResponse.success(checks));
    }

    /**
     * 创建质量检查
     * POST /api/merchant/pms/service-records/{id}/quality
     */
    @PostMapping("/service-records/{id}/quality")
    @RequirePermission(value = {"pms:quality:create"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<PmsServiceQualityCheck>> createQualityCheck(
            @PathVariable Integer id,
            @RequestBody QualityCheckRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        MerchantUserDetails userDetails = (MerchantUserDetails) authentication.getPrincipal();
        Integer inspectorId = userDetails.getId();
        
        PmsServiceQualityCheck check = qualityService.create(id, request, inspectorId, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("质量检查创建成功", check));
    }

    // ==================== 服务异常管理 API ====================

    /**
     * 获取服务异常列表
     * GET /api/merchant/pms/service-exceptions
     */
    @GetMapping("/service-exceptions")
    @RequirePermission(value = {"pms:exception:list"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getServiceExceptions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "reportTime") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String exceptionType,
            @RequestParam(required = false) String severityLevel,
            @RequestParam(required = false) String status) {
        
        Integer merchantId = getCurrentMerchantId();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<PmsServiceException> result = exceptionService.list(merchantId, exceptionType, severityLevel, status, pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", result.getContent());
        response.put("total", result.getTotalElements());
        response.put("page", result.getNumber());
        response.put("pageSize", result.getSize());
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * 上报服务异常
     * POST /api/merchant/pms/service-exceptions
     */
    @PostMapping("/service-exceptions")
    @RequirePermission(value = {"pms:exception:report"}, roles = {"owner", "manager", "staff"})
    public ResponseEntity<ApiResponse<PmsServiceException>> reportServiceException(
            @RequestBody ServiceExceptionRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        MerchantUserDetails userDetails = (MerchantUserDetails) authentication.getPrincipal();
        Integer reporterId = userDetails.getId();
        
        PmsServiceException exception = exceptionService.report(request, reporterId, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("异常上报成功", exception));
    }

    /**
     * 处理服务异常
     * PUT /api/merchant/pms/service-exceptions/{id}
     */
    @PutMapping("/service-exceptions/{id}")
    @RequirePermission(value = {"pms:exception:handle"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<PmsServiceException>> handleServiceException(
            @PathVariable Integer id,
            @RequestBody ServiceExceptionHandleRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        PmsServiceException exception = exceptionService.handle(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("异常处理成功", exception));
    }

    // ==================== 服务改进管理 API ====================

    /**
     * 获取改进方案列表
     * GET /api/merchant/pms/service-improvements
     */
    @GetMapping("/service-improvements")
    @RequirePermission(value = {"pms:improvement:list"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getServiceImprovements(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir,
            @RequestParam(required = false) String sourceType,
            @RequestParam(required = false) String implementationStatus) {
        
        Integer merchantId = getCurrentMerchantId();
        Sort sort = sortDir.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(page, size, sort);
        
        Page<PmsServiceImprovement> result = improvementService.list(merchantId, sourceType, implementationStatus, pageable);
        
        Map<String, Object> response = new HashMap<>();
        response.put("list", result.getContent());
        response.put("total", result.getTotalElements());
        response.put("page", result.getNumber());
        response.put("pageSize", result.getSize());
        
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    /**
     * 创建改进方案
     * POST /api/merchant/pms/service-improvements
     */
    @PostMapping("/service-improvements")
    @RequirePermission(value = {"pms:improvement:create"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<PmsServiceImprovement>> createServiceImprovement(
            @RequestBody ServiceImprovementRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        PmsServiceImprovement improvement = improvementService.create(request, merchantId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success("改进方案创建成功", improvement));
    }

    /**
     * 更新改进方案
     * PUT /api/merchant/pms/service-improvements/{id}
     */
    @PutMapping("/service-improvements/{id}")
    @RequirePermission(value = {"pms:improvement:update"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<PmsServiceImprovement>> updateServiceImprovement(
            @PathVariable Integer id,
            @RequestBody ServiceImprovementUpdateRequest request) {
        
        Integer merchantId = getCurrentMerchantId();
        PmsServiceImprovement improvement = improvementService.update(id, request, merchantId);
        return ResponseEntity.ok(ApiResponse.success("改进方案更新成功", improvement));
    }

    /**
     * 获取服务过程统计
     * GET /api/merchant/pms/service-process/{recordId}/stats
     */
    @GetMapping("/service-process/{recordId}/stats")
    @RequirePermission(value = {"pms:stats:view"}, roles = {"owner", "manager"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getServiceProcessStats(@PathVariable Integer recordId) {
        Integer merchantId = getCurrentMerchantId();
        Map<String, Object> stats = processService.getServiceProcessStats(merchantId, recordId);
        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
