package com.petshop.controller.api.merchant;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.category.MerchantQualificationStatusDTO;
import com.petshop.dto.category.QualificationValidationRequest;
import com.petshop.dto.category.QualificationValidationResult;
import com.petshop.security.annotation.RequirePermission;
import com.petshop.service.category.CategoryAccessRuleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/merchant/category-access-rules")
@Tag(name = "商家资质管理", description = "商家端资质查询和校验相关接口")
public class MerchantCategoryAccessRuleController {

    @Autowired
    private CategoryAccessRuleService categoryAccessRuleService;

    @Operation(summary = "获取我的资质状态", description = "获取商家在所有类目的资质合规状态")
    @GetMapping("/my-qualifications")
    @RequirePermission(roles = {"merchant"})
    public ResponseEntity<ApiResponse<List<MerchantQualificationStatusDTO>>> getMyQualifications(
            @RequestParam Integer merchantId) {
        List<MerchantQualificationStatusDTO> qualifications = categoryAccessRuleService.getMerchantAllQualifications(merchantId);
        return ResponseEntity.ok(ApiResponse.success(qualifications));
    }

    @Operation(summary = "获取指定类目的资质状态", description = "获取商家在指定类目的资质合规状态")
    @GetMapping("/qualifications/{categoryId}")
    @RequirePermission(roles = {"merchant"})
    public ResponseEntity<ApiResponse<MerchantQualificationStatusDTO>> getQualificationByCategory(
            @RequestParam Integer merchantId,
            @PathVariable Integer categoryId,
            @RequestParam String categoryType) {
        MerchantQualificationStatusDTO status = categoryAccessRuleService.getMerchantQualificationStatus(
                merchantId, categoryType, categoryId);
        return ResponseEntity.ok(ApiResponse.success(status));
    }

    @Operation(summary = "校验资质", description = "校验商家提交的资质是否满足要求")
    @PostMapping("/validate")
    @RequirePermission(roles = {"merchant"})
    public ResponseEntity<ApiResponse<QualificationValidationResult>> validateQualification(
            @RequestBody @Valid QualificationValidationRequest request) {
        QualificationValidationResult result = categoryAccessRuleService.validateQualification(request);
        String message = result.getPassed() ? "资质校验通过" : "资质校验不通过";
        return ResponseEntity.ok(ApiResponse.success(message, result));
    }

    @Operation(summary = "获取类目准入要求", description = "获取指定类目的准入规则列表")
    @GetMapping("/requirements/{categoryId}")
    public ResponseEntity<ApiResponse<List<com.petshop.dto.category.CategoryAccessRuleDTO>>> getCategoryRequirements(
            @PathVariable Integer categoryId,
            @RequestParam String categoryType) {
        List<com.petshop.dto.category.CategoryAccessRuleDTO> requirements = categoryAccessRuleService.findByCategoryId(categoryId, categoryType);
        return ResponseEntity.ok(ApiResponse.success(requirements));
    }
}
