package com.petshop.finance.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.finance.dto.ClaimApplicationRequest;
import com.petshop.finance.dto.InsuranceClaimDTO;
import com.petshop.finance.service.InsuranceClaimService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.math.BigDecimal;

/**
 * 保险理赔控制器
 * 提供保险理赔的 API 接口
 */
@RestController
@RequestMapping("/api/finance/insurance/claim")
public class InsuranceClaimController {

    @Autowired
    private InsuranceClaimService insuranceClaimService;

    /**
     * 申请理赔
     *
     * @param request 理赔申请请求
     * @return 理赔信息
     */
    @PostMapping
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> submitClaim(
            @Valid @RequestBody ClaimApplicationRequest request) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.submitClaim(request);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("理赔申请提交成功", claim));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("提交理赔申请失败：" + e.getMessage()));
        }
    }

    /**
     * 查询理赔详情
     *
     * @param id 理赔 ID
     * @return 理赔详情
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> getClaimById(@PathVariable Integer id) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.findById(id);
            if (claim == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "理赔申请不存在"));
            }
            return ResponseEntity.ok(ApiResponse.success(claim));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔详情失败：" + e.getMessage()));
        }
    }

    /**
     * 查询我的理赔列表
     *
     * @param userId 用户 ID
     * @param status 理赔状态（可选）
     * @param page   页码（从0开始）
     * @param size   每页大小
     * @return 理赔分页列表
     */
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Page<InsuranceClaimDTO>>> getMyClaims(
            @RequestParam Integer userId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsuranceClaimDTO> claims;
            if (status != null && !status.trim().isEmpty()) {
                claims = insuranceClaimService.findByUserIdAndStatus(userId, status, pageable);
            } else {
                claims = insuranceClaimService.findByUserId(userId, pageable);
            }
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));
        }
    }

    /**
     * 查询所有理赔列表（管理员权限）
     *
     * @param page 页码（从0开始）
     * @param size 每页大小
     * @return 理赔分页列表
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<InsuranceClaimDTO>>> getAllClaims(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InsuranceClaimDTO> claims = insuranceClaimService.findAll(pageable);
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));
        }
    }

    /**
     * 审核理赔（管理员权限）
     *
     * @param id              理赔 ID
     * @param status          审核状态
     * @param reviewerId      审核人 ID
     * @param reviewComment   审核意见
     * @param approvedAmount  批准金额
     * @return 更新后的理赔信息
     */
    @PutMapping("/{id}/audit")
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> auditClaim(
            @PathVariable Integer id,
            @RequestParam String status,
            @RequestParam Integer reviewerId,
            @RequestParam(required = false) String reviewComment,
            @RequestParam(required = false) BigDecimal approvedAmount) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.auditClaim(id, status, reviewerId, reviewComment, approvedAmount);
            return ResponseEntity.ok(ApiResponse.success("理赔审核成功", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("审核理赔失败：" + e.getMessage()));
        }
    }

    /**
     * 批准理赔（管理员权限）
     *
     * @param id             理赔 ID
     * @param reviewerId     审核人 ID
     * @param reviewComment  审核意见
     * @param approvedAmount 批准金额
     * @return 更新后的理赔信息
     */
    @PutMapping("/{id}/approve")
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> approveClaim(
            @PathVariable Integer id,
            @RequestParam Integer reviewerId,
            @RequestParam(required = false) String reviewComment,
            @RequestParam BigDecimal approvedAmount) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.approveClaim(id, reviewerId, reviewComment, approvedAmount);
            return ResponseEntity.ok(ApiResponse.success("理赔已批准", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("批准理赔失败：" + e.getMessage()));
        }
    }

    /**
     * 拒绝理赔（管理员权限）
     *
     * @param id            理赔 ID
     * @param reviewerId    审核人 ID
     * @param reviewComment 审核意见
     * @return 更新后的理赔信息
     */
    @PutMapping("/{id}/reject")
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> rejectClaim(
            @PathVariable Integer id,
            @RequestParam Integer reviewerId,
            @RequestParam String reviewComment) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.rejectClaim(id, reviewerId, reviewComment);
            return ResponseEntity.ok(ApiResponse.success("理赔已拒绝", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("拒绝理赔失败：" + e.getMessage()));
        }
    }

    /**
     * 标记为已赔付（管理员权限）
     *
     * @param id 理赔 ID
     * @return 更新后的理赔信息
     */
    @PutMapping("/{id}/paid")
    public ResponseEntity<ApiResponse<InsuranceClaimDTO>> markAsPaid(@PathVariable Integer id) {
        try {
            InsuranceClaimDTO claim = insuranceClaimService.markAsPaid(id);
            return ResponseEntity.ok(ApiResponse.success("理赔已标记为已赔付", claim));
        } catch (RuntimeException e) {
            if (e.getMessage().contains("不存在")) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("标记已赔付失败：" + e.getMessage()));
        }
    }

    /**
     * 根据保单 ID 查询理赔列表
     *
     * @param policyId 保单 ID
     * @return 理赔列表
     */
    @GetMapping("/policy/{policyId}")
    public ResponseEntity<ApiResponse<java.util.List<InsuranceClaimDTO>>> getClaimsByPolicyId(
            @PathVariable Integer policyId) {
        try {
            java.util.List<InsuranceClaimDTO> claims = insuranceClaimService.findByPolicyId(policyId);
            return ResponseEntity.ok(ApiResponse.success(claims));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("查询理赔列表失败：" + e.getMessage()));
        }
    }
}
