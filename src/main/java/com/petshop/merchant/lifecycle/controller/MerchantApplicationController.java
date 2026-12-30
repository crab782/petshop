package com.petshop.merchant.lifecycle.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.MerchantApplication;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationDTO;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationRequest;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationReviewRequest;
import com.petshop.merchant.lifecycle.service.MerchantApplicationService;
import com.petshop.security.annotation.RequirePermission;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 商户入驻申请控制器
 * <p>
 * 提供商户入驻申请的 RESTful API 接口，包括提交申请、查询申请、更新申请、撤回申请、审核申请等功能
 * </p>
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Tag(name = "商户入驻申请管理", description = "提供商户入驻申请的相关 API 接口")
@RestController
@RequestMapping("/api/merchant/application")
public class MerchantApplicationController {

    @Autowired
    private MerchantApplicationService merchantApplicationService;

    /**
     * 提交商户入驻申请
     *
     * @param request 商户入驻申请请求 DTO
     * @return 创建的商户入驻申请信息
     */
    @Operation(summary = "提交入驻申请", description = "商户提交入驻申请，等待平台管理员审核")
    @PostMapping
    @RequirePermission(value = {"merchant:application:submit"})
    public ResponseEntity<ApiResponse<MerchantApplicationDTO>> submitApplication(
            @Valid @RequestBody MerchantApplicationRequest request) {
        log.info("收到商户入驻申请：{}", request);
        
        MerchantApplication application = merchantApplicationService.submitApplication(request);
        MerchantApplicationDTO dto = convertToDTO(application);
        
        return ResponseEntity.ok(ApiResponse.success("申请提交成功", dto));
    }

    /**
     * 根据 ID 查询申请详情
     *
     * @param id 申请 ID
     * @return 申请详情
     */
    @Operation(summary = "查询申请详情", description = "根据申请 ID 查询入驻申请详情")
    @GetMapping("/{id}")
    @RequirePermission(value = {"merchant:application:view"})
    public ResponseEntity<ApiResponse<MerchantApplicationDTO>> getApplicationById(
            @PathVariable @Parameter(description = "申请 ID") Long id) {
        log.info("查询申请详情，ID: {}", id);
        
        MerchantApplication application = merchantApplicationService.getApplicationById(id);
        if (application == null) {
            return ResponseEntity.ok(ApiResponse.error("申请不存在"));
        }
        
        MerchantApplicationDTO dto = convertToDTO(application);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    /**
     * 根据申请编号查询
     *
     * @param applicationNo 申请编号
     * @return 申请详情
     */
    @Operation(summary = "根据编号查询申请", description = "根据申请编号查询入驻申请详情")
    @GetMapping("/no/{applicationNo}")
    @RequirePermission(value = {"merchant:application:view"})
    public ResponseEntity<ApiResponse<MerchantApplicationDTO>> getApplicationByNo(
            @PathVariable @Parameter(description = "申请编号") String applicationNo) {
        log.info("查询申请详情，编号：{}", applicationNo);
        
        MerchantApplication application = merchantApplicationService.getApplicationByNo(applicationNo);
        if (application == null) {
            return ResponseEntity.ok(ApiResponse.error("申请不存在"));
        }
        
        MerchantApplicationDTO dto = convertToDTO(application);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    /**
     * 更新申请信息
     *
     * @param id 申请 ID
     * @param request 商户入驻申请请求 DTO
     * @return 更新后的申请信息
     */
    @Operation(summary = "更新申请信息", description = "更新入驻申请信息，仅限待审核状态的申请")
    @PutMapping("/{id}")
    @RequirePermission(value = {"merchant:application:update"})
    public ResponseEntity<ApiResponse<MerchantApplicationDTO>> updateApplication(
            @PathVariable @Parameter(description = "申请 ID") Long id,
            @Valid @RequestBody MerchantApplicationRequest request) {
        log.info("更新申请信息，ID: {}", id);
        
        MerchantApplication application = merchantApplicationService.getApplicationById(id);
        if (application == null) {
            return ResponseEntity.ok(ApiResponse.error("申请不存在"));
        }
        
        if (!"pending".equals(application.getStatus())) {
            return ResponseEntity.ok(ApiResponse.error("已审核的申请不允许修改"));
        }
        
        MerchantApplication updated = merchantApplicationService.updateApplication(request);
        MerchantApplicationDTO dto = convertToDTO(updated);
        
        return ResponseEntity.ok(ApiResponse.success("更新成功", dto));
    }

    /**
     * 撤回申请
     *
     * @param id 申请 ID
     * @param reason 撤回原因
     * @return 操作结果
     */
    @Operation(summary = "撤回申请", description = "撤回入驻申请，仅限待审核状态的申请")
    @DeleteMapping("/{id}")
    @RequirePermission(value = {"merchant:application:withdraw"})
    public ResponseEntity<ApiResponse<Void>> withdrawApplication(
            @PathVariable @Parameter(description = "申请 ID") Long id,
            @RequestParam @Parameter(description = "撤回原因") String reason) {
        log.info("撤回申请，ID: {}, 原因：{}", id, reason);
        
        try {
            merchantApplicationService.withdrawApplication(id, reason);
            return ResponseEntity.ok(ApiResponse.success("撤回成功", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * 申请列表（分页）
     *
     * @param params 搜索参数
     * @param page 页码
     * @param size 每页大小
     * @return 分页申请列表
     */
    @Operation(summary = "申请列表", description = "多条件搜索入驻申请列表（分页）")
    @GetMapping("/list")
    @RequirePermission(value = {"merchant:application:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getApplicationList(
            @RequestParam Map<String, Object> params,
            @RequestParam(defaultValue = "1") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int size) {
        log.info("查询申请列表，参数：{}, 页码：{}, 大小：{}", params, page, size);
        
        Page<MerchantApplication> mpPage = merchantApplicationService.searchApplications(params, page, size);
        
        List<MerchantApplicationDTO> records = mpPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", mpPage.getTotal());
        result.put("pages", mpPage.getPages());
        result.put("current", mpPage.getCurrent());
        result.put("size", mpPage.getSize());
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 我的申请列表
     *
     * @param page 页码
     * @param size 每页大小
     * @return 我的申请列表
     */
    @Operation(summary = "我的申请列表", description = "查询当前用户提交的入驻申请列表")
    @GetMapping("/my")
    @RequirePermission(value = {"merchant:application:view"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMyApplications(
            @RequestParam(defaultValue = "1") @Parameter(description = "页码") int page,
            @RequestParam(defaultValue = "10") @Parameter(description = "每页大小") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String merchantType,
            @RequestParam(required = false) String status) {
        log.info("查询我的申请列表，页码：{}, 大小：{}, keyword：{}, merchantType：{}, status：{}", page, size, keyword, merchantType, status);
        
        Long currentUserId = getCurrentUserId();
        Map<String, Object> params = new HashMap<>();
        params.put("userId", currentUserId);
        if (keyword != null && !keyword.trim().isEmpty()) {
            params.put("keyword", keyword.trim());
        }
        if (merchantType != null && !merchantType.trim().isEmpty()) {
            params.put("merchantType", merchantType.trim());
        }
        if (status != null && !status.trim().isEmpty()) {
            params.put("status", status.trim());
        }
        
        Page<MerchantApplication> mpPage = merchantApplicationService.searchApplications(params, page, size);
        
        List<MerchantApplicationDTO> records = mpPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", mpPage.getTotal());
        result.put("pages", mpPage.getPages());
        result.put("current", mpPage.getCurrent());
        result.put("size", mpPage.getSize());
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 审核申请（管理端）
     *
     * @param id 申请 ID
     * @param request 审核请求 DTO
     * @return 操作结果
     */
    @Operation(summary = "审核申请", description = "平台管理员审核入驻申请（需要 ADMIN 权限）")
    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    @RequirePermission(value = {"merchant:application:review"})
    public ResponseEntity<ApiResponse<Void>> reviewApplication(
            @PathVariable @Parameter(description = "申请 ID") Long id,
            @Valid @RequestBody MerchantApplicationReviewRequest request) {
        log.info("审核申请，ID: {}, 状态：{}", id, request.getStatus());
        
        try {
            Long reviewerId = getCurrentAdminId();
            merchantApplicationService.reviewApplication(id, request.getStatus(), 
                    request.getRejectionReason(), reviewerId);
            return ResponseEntity.ok(ApiResponse.success("审核成功", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * 批量审核申请（管理端）
     *
     * @param params 参数（ids, status, rejectionReason）
     * @return 操作结果
     */
    @Operation(summary = "批量审核申请", description = "批量审核入驻申请（需要 ADMIN 权限）")
    @PostMapping("/batch-review")
    @PreAuthorize("hasRole('ADMIN')")
    @RequirePermission(value = {"merchant:application:review"})
    public ResponseEntity<ApiResponse<Void>> batchReviewApplications(
            @RequestBody Map<String, Object> params) {
        log.info("批量审核申请，参数：{}", params);
        
        try {
            @SuppressWarnings("unchecked")
            List<Long> ids = (List<Long>) params.get("ids");
            String status = (String) params.get("status");
            String rejectionReason = (String) params.get("rejectionReason");
            
            if (ids == null || ids.isEmpty()) {
                return ResponseEntity.ok(ApiResponse.error("申请 ID 列表不能为空"));
            }
            
            if (!"approved".equals(status) && !"rejected".equals(status)) {
                return ResponseEntity.ok(ApiResponse.error("审核状态必须是 approved 或 rejected"));
            }
            
            if ("rejected".equals(status) && (rejectionReason == null || rejectionReason.isEmpty())) {
                return ResponseEntity.ok(ApiResponse.error("审核拒绝时必须填写拒绝原因"));
            }
            
            Long reviewerId = getCurrentAdminId();
            int count = merchantApplicationService.batchReviewApplications(ids, status, rejectionReason, reviewerId);
            
            return ResponseEntity.ok(ApiResponse.success("成功审核 " + count + " 条申请", null));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(ApiResponse.error(e.getMessage()));
        }
    }

    /**
     * 申请统计（管理端）
     *
     * @return 统计结果
     */
    @Operation(summary = "申请统计", description = "统计各状态申请数量（需要 ADMIN 权限）")
    @GetMapping("/statistics")
    @PreAuthorize("hasRole('ADMIN')")
    @RequirePermission(value = {"merchant:application:statistics"})
    public ResponseEntity<ApiResponse<Map<String, Object>>> getApplicationStatistics() {
        log.info("查询申请统计");
        
        Map<String, Long> statistics = merchantApplicationService.countApplicationsByStatus();
        Map<String, Object> result = new HashMap<>(statistics);
        
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 将实体转换为 DTO
     *
     * @param application 申请实体
     * @return 申请 DTO
     */
    private MerchantApplicationDTO convertToDTO(MerchantApplication application) {
        MerchantApplicationDTO dto = new MerchantApplicationDTO();
        BeanUtils.copyProperties(application, dto);
        
        if (application != null) {
            dto.setMerchantTypeLabel(getMerchantTypeLabel(application.getMerchantType()));
            dto.setStatusLabel(getStatusLabel(application.getStatus()));
        }
        
        return dto;
    }

    /**
     * 获取商户类型文本
     *
     * @param merchantType 商户类型
     * @return 商户类型文本
     */
    private String getMerchantTypeLabel(String merchantType) {
        if (merchantType == null) {
            return "";
        }
        return switch (merchantType) {
            case "individual" -> "个体工商户";
            case "enterprise" -> "企业";
            case "other" -> "其他";
            default -> merchantType;
        };
    }

    /**
     * 获取状态文本
     *
     * @param status 状态
     * @return 状态文本
     */
    private String getStatusLabel(String status) {
        if (status == null) {
            return "";
        }
        return switch (status) {
            case "pending" -> "待审核";
            case "approved" -> "已通过";
            case "rejected" -> "已拒绝";
            case "withdrawn" -> "已撤回";
            default -> status;
        };
    }

    /**
     * 获取当前登录用户 ID
     *
     * @return 当前用户 ID
     */
    private Long getCurrentUserId() {
        return 1L;
    }

    /**
     * 获取当前管理员 ID
     *
     * @return 当前管理员 ID
     */
    private Long getCurrentAdminId() {
        return 1L;
    }
}
