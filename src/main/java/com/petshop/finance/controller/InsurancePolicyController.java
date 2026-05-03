package com.petshop.finance.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.finance.dto.InsurancePolicyDTO;
import com.petshop.finance.dto.PurchaseInsuranceRequest;
import com.petshop.finance.service.InsurancePolicyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

/**
 * 保险保单控制器
 * 提供保险保单的 API 接口
 */
@RestController
@RequestMapping("/api/finance/insurance/policy")
public class InsurancePolicyController {

    @Autowired
    private InsurancePolicyService insurancePolicyService;

    /**
     * 购买保险
     *
     * @param request 购买保险请求
     * @return 保单信息
     */
    @PostMapping
    public ResponseEntity<ApiResponse<InsurancePolicyDTO>> purchaseInsurance(
            @Valid @RequestBody PurchaseInsuranceRequest request) {
        try {
            InsurancePolicyDTO policy = insurancePolicyService.purchaseInsurance(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("保险购买成功", policy));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("购买保险失败：" + e.getMessage()));
        }
    }

    /**
     * 查询保单详情
     *
     * @param id 保单 ID
     * @return 保单详情
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InsurancePolicyDTO>> getPolicyById(@PathVariable Integer id) {
        try {
            InsurancePolicyDTO policy = insurancePolicyService.findById(id);
            if (policy == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "保单不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(policy));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保单详情失败：" + e.getMessage()));
        }
    }

    /**
     * 查询我的保单列表
     *
     * @param userId 用户 ID
     * @param status 保单状态（可选）
     * @param page   页码（从0开始）
     * @param size   每页大小
     * @return 保单分页列表
     */
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Page<InsurancePolicyDTO>>> getMyPolicies(
            @RequestParam Integer userId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsurancePolicyDTO> policies;
            if (status != null && !status.trim().isEmpty()) {
                policies = insurancePolicyService.findByUserIdAndStatus(userId, status, pageable.getPageNumber() + 1, pageable.getPageSize());
            } else {
                policies = insurancePolicyService.findByUserId(userId, pageable.getPageNumber() + 1, pageable.getPageSize());
            }
            return ResponseEntity.ok(ApiResponse.success(policies));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));
        }
    }

    /**
     * 查询所有保单列表（管理员权限）
     *
     * @param page 页码（从0开始）
     * @param size 每页大小
     * @return 保单分页列表
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<InsurancePolicyDTO>>> getAllPolicies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsurancePolicyDTO> policies = insurancePolicyService.findAll(pageable.getPageNumber() + 1, pageable.getPageSize());
            return ResponseEntity.ok(ApiResponse.success(policies));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询保单列表失败：" + e.getMessage()));
        }
    }

    /**
     * 取消保单
     *
     * @param id     保单 ID
     * @param reason 取消原因
     * @return 更新后的保单信息
     */
    @PutMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<InsurancePolicyDTO>> cancelPolicy(
            @PathVariable Integer id,
            @RequestParam(required = false) String reason) {
        try {
            InsurancePolicyDTO policy = insurancePolicyService.cancelPolicy(id, reason);
            return ResponseEntity.ok(ApiResponse.success("保单已取消", policy));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("取消保单失败：" + e.getMessage()));
        }
    }

    /**
     * 更新保单状态（管理员权限）
     *
     * @param id     保单 ID
     * @param status 新状态
     * @return 更新后的保单信息
     */
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<InsurancePolicyDTO>> updateStatus(
            @PathVariable Integer id,
            @RequestParam String status) {
        try {
            InsurancePolicyDTO policy = insurancePolicyService.updateStatus(id, status);
            return ResponseEntity.ok(ApiResponse.success("保单状态已更新", policy));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("更新保单状态失败：" + e.getMessage()));
        }
    }

    /**
     * 查询即将过期的保单列表
     *
     * @param days 天数
     * @return 保单列表
     */
    @GetMapping("/expiring")
    public ResponseEntity<ApiResponse<java.util.List<InsurancePolicyDTO>>> getExpiringPolicies(
            @RequestParam(defaultValue = "30") Integer days) {
        try {
            java.util.List<InsurancePolicyDTO> policies = insurancePolicyService.findExpiringSoon(days);
            return ResponseEntity.ok(ApiResponse.success(policies));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询即将过期保单失败：" + e.getMessage()));
        }
    }

    /**
     * 同步保险公司订单状态
     *
     * @param id 保单 ID
     * @return 同步结果
     */
    @PostMapping("/{id}/sync")
    public ResponseEntity<ApiResponse<Boolean>> syncWithInsuranceCompany(@PathVariable Integer id) {
        try {
            boolean success = insurancePolicyService.syncWithInsuranceCompany(id);
            if (success) {
                return ResponseEntity.ok(ApiResponse.success(true, "同步成功"));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "保单不存在"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("同步失败：" + e.getMessage()));
        }
    }
}
