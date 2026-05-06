package com.petshop.merchant.lifecycle.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.merchant.lifecycle.dto.*;
import com.petshop.merchant.lifecycle.entity.MerchantKYC;
import com.petshop.merchant.lifecycle.service.MerchantKYCService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 商户 KYC 认证控制器
 * 提供商户实名认证相关 API 接口
 *
 * @author Petshop
 * @since 2026-05-07
 */
@Slf4j
@RestController
@RequestMapping("/api/merchant/kyc")
@RequiredArgsConstructor
@Tag(name = "商户 KYC 认证管理", description = "商户实名认证、OCR 识别、人脸识别、审核等接口")
public class MerchantKYCController {

    private final MerchantKYCService merchantKYCService;

    /**
     * 身份证 OCR 识别
     * POST /api/merchant/kyc/idcard-ocr
     */
    @PostMapping("/idcard-ocr")
    @Operation(summary = "身份证 OCR 识别", description = "上传身份证图片并识别提取信息")
    public ResponseEntity<ApiResponse<Map<String, String>>> idCardOCR(
            @Parameter(description = "OCR 识别请求", required = true)
            @RequestBody IDCardOCRRequest request) {

        log.info("收到身份证 OCR 识别请求");
        Map<String, String> result = merchantKYCService.idCardOCR(request);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 人脸识别比对
     * POST /api/merchant/kyc/face-recognition
     */
    @PostMapping("/face-recognition")
    @Operation(summary = "人脸识别比对", description = "进行人脸照片与身份证照片比对")
    public ResponseEntity<ApiResponse<Map<String, Object>>> faceRecognition(
            @Parameter(description = "人脸识别请求", required = true)
            @RequestBody FaceRecognitionRequest request) {

        log.info("收到人脸识别请求");
        Map<String, Object> result = merchantKYCService.faceRecognition(request);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    /**
     * 提交 KYC 认证申请
     * POST /api/merchant/kyc
     */
    @PostMapping
    @Operation(summary = "提交 KYC 认证", description = "提交商户实名认证申请")
    public ResponseEntity<ApiResponse<MerchantKYC>> submitKYC(
            @Parameter(description = "KYC 认证提交请求", required = true)
            @RequestBody MerchantKYCRequest request) {

        log.info("收到 KYC 认证提交请求，商户 ID: {}", request.getMerchantId());
        MerchantKYC kyc = merchantKYCService.submitKYC(request);
        return ResponseEntity.ok(ApiResponse.success("KYC 认证申请已提交", kyc));
    }

    /**
     * 根据 ID 查询 KYC 认证状态
     * GET /api/merchant/kyc/{id}
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询认证状态", description = "根据认证 ID 查询认证详情")
    public ResponseEntity<ApiResponse<MerchantKYCDTO>> getKYCById(
            @Parameter(description = "认证 ID", required = true)
            @PathVariable Integer id) {

        log.info("查询 KYC 认证详情，ID: {}", id);
        MerchantKYCDTO dto = merchantKYCService.getKYCById(id);
        return ResponseEntity.ok(ApiResponse.success(dto));
    }

    /**
     * 根据商户 ID 查询 KYC 认证列表
     * GET /api/merchant/kyc/merchant/{merchantId}
     */
    @GetMapping("/merchant/{merchantId}")
    @Operation(summary = "根据商户 ID 查询认证", description = "查询指定商户的所有认证记录")
    public ResponseEntity<ApiResponse<List<MerchantKYCDTO>>> getKYCByMerchantId(
            @Parameter(description = "商户 ID", required = true)
            @PathVariable Integer merchantId) {

        log.info("查询商户 KYC 认证列表，商户 ID: {}", merchantId);
        List<MerchantKYCDTO> list = merchantKYCService.getKYCByMerchantId(merchantId);
        return ResponseEntity.ok(ApiResponse.success(list));
    }

    /**
     * 审核 KYC 认证（管理端）
     * PUT /api/merchant/kyc/{id}/review
     */
    @PutMapping("/{id}/review")
    @Operation(summary = "审核认证", description = "管理端审核 KYC 认证申请")
    public ResponseEntity<ApiResponse<MerchantKYCDTO>> reviewKYC(
            @Parameter(description = "认证 ID", required = true)
            @PathVariable Integer id,
            @Parameter(description = "审核请求", required = true)
            @RequestBody KYCReviewRequest request) {

        log.info("收到 KYC 认证审核请求，认证 ID: {}, 审核结果: {}", id, request.getStatus());
        MerchantKYCDTO dto = merchantKYCService.reviewKYC(id, request);
        return ResponseEntity.ok(ApiResponse.success("审核完成", dto));
    }

    /**
     * 获取 KYC 认证列表（分页）
     * GET /api/merchant/kyc/list
     */
    @GetMapping("/list")
    @Operation(summary = "认证列表", description = "分页查询 KYC 认证列表")
    public ResponseEntity<ApiResponse<Page<MerchantKYCDTO>>> getKYCList(
            @Parameter(description = "页码", example = "1")
            @RequestParam(defaultValue = "1") int pageNum,
            @Parameter(description = "每页大小", example = "10")
            @RequestParam(defaultValue = "10") int pageSize,
            @Parameter(description = "状态筛选")
            @RequestParam(required = false) String status,
            @Parameter(description = "认证类型筛选")
            @RequestParam(required = false) String kycType) {

        log.info("查询 KYC 认证列表，页码: {}, 每页大小: {}", pageNum, pageSize);
        Page<MerchantKYCDTO> page = merchantKYCService.getKYCList(pageNum, pageSize, status, kycType);
        return ResponseEntity.ok(ApiResponse.success(page));
    }
}
