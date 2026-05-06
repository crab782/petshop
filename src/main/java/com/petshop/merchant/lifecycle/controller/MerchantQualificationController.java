package com.petshop.merchant.lifecycle.controller;

import com.petshop.dto.ApiResponse;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationDTO;
import com.petshop.merchant.lifecycle.dto.MerchantQualificationRequest;
import com.petshop.merchant.lifecycle.dto.QualificationReviewRequest;
import com.petshop.merchant.lifecycle.service.MerchantQualificationService;
import com.petshop.merchant.lifecycle.service.QualificationTemplateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 商户资质管理控制器
 * 
 * 提供商户资质管理相关的API接口，包括上传、OCR识别、提交、审核等功能。
 */
@Slf4j
@RestController
@RequestMapping("/api/merchant/qualification")
@RequiredArgsConstructor
@Tag(name = "商户资质管理", description = "商户资质审核管理相关接口")
public class MerchantQualificationController {

    private final MerchantQualificationService merchantQualificationService;
    private final QualificationTemplateService qualificationTemplateService;

    /**
     * 上传资质文件
     */
    @PostMapping("/upload")
    @Operation(summary = "上传资质文件", description = "商户上传资质文件，返回资质ID")
    public ApiResponse<MerchantQualificationDTO> uploadQualification(
            @Parameter(description = "商户ID") @RequestParam Long merchantId,
            @Parameter(description = "资质文件URL") @RequestParam String fileUrl,
            @Parameter(description = "资质类型") @RequestParam String qualificationType) {

        log.info("上传资质文件: merchantId={}, qualificationType={}", merchantId, qualificationType);
        MerchantQualificationDTO result = merchantQualificationService.uploadQualification(merchantId, fileUrl, qualificationType);
        return ApiResponse.success(result);
    }

    /**
     * OCR识别资质文件
     */
    @PostMapping("/ocr")
    @Operation(summary = "OCR识别", description = "对资质文件进行OCR识别，自动提取信息")
    public ApiResponse<String> ocrRecognition(
            @Parameter(description = "资质ID") @RequestParam Long qualificationId) {

        log.info("执行OCR识别: qualificationId={}", qualificationId);
        String result = merchantQualificationService.ocrRecognition(qualificationId);
        return ApiResponse.success(result);
    }

    /**
     * 提交资质审核
     */
    @PostMapping
    @Operation(summary = "提交资质", description = "商户提交资质信息进行审核")
    public ApiResponse<MerchantQualificationDTO> submitQualification(
            @Validated @RequestBody MerchantQualificationRequest request) {

        log.info("提交资质审核: merchantId={}, qualificationType={}", request.getMerchantId(), request.getQualificationType());
        MerchantQualificationDTO result = merchantQualificationService.submitQualification(request);
        return ApiResponse.success(result);
    }

    /**
     * 查询资质详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询资质", description = "根据ID查询资质详情")
    public ApiResponse<MerchantQualificationDTO> getQualification(
            @Parameter(description = "资质ID") @PathVariable Long id) {

        log.info("查询资质详情: id={}", id);
        MerchantQualificationDTO result = merchantQualificationService.getQualificationById(id);
        return ApiResponse.success(result);
    }

    /**
     * 审核资质
     */
    @PutMapping("/{id}/review")
    @Operation(summary = "审核资质", description = "管理员审核商户资质")
    public ApiResponse<MerchantQualificationDTO> reviewQualification(
            @Parameter(description = "资质ID") @PathVariable Long id,
            @Validated @RequestBody QualificationReviewRequest request) {

        request.setId(id);
        log.info("审核资质: id={}, reviewResult={}", id, request.getReviewResult());
        MerchantQualificationDTO result = merchantQualificationService.reviewQualification(request);
        return ApiResponse.success(result);
    }

    /**
     * 获取资质列表
     */
    @GetMapping("/list")
    @Operation(summary = "资质列表", description = "获取商户资质列表")
    public ApiResponse<List<MerchantQualificationDTO>> getQualificationList(
            @Parameter(description = "商户ID") @RequestParam Long merchantId,
            @Parameter(description = "状态（可选）") @RequestParam(required = false) String status) {

        log.info("获取资质列表: merchantId={}, status={}", merchantId, status);
        List<MerchantQualificationDTO> result = merchantQualificationService.getQualificationList(merchantId, status);
        return ApiResponse.success(result);
    }

    /**
     * 获取即将到期的资质
     */
    @GetMapping("/expiring")
    @Operation(summary = "即将到期资质", description = "获取即将到期的资质列表")
    public ApiResponse<List<MerchantQualificationDTO>> getExpiringQualifications(
            @Parameter(description = "天数") @RequestParam(defaultValue = "30") Integer days) {

        log.info("获取即将到期的资质: days={}", days);
        List<MerchantQualificationDTO> result = merchantQualificationService.getExpiringQualifications(days);
        return ApiResponse.success(result);
    }
}
