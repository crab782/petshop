package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.entity.Merchant;
import com.petshop.entity.ShopQualification;
import com.petshop.exception.UnauthorizedException;
import com.petshop.exception.BadRequestException;
import com.petshop.service.MerchantService;
import com.petshop.service.ShopQualificationService;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.erp.shop.ShopQualificationMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 商家端 - 店铺信息管理 Controller
 * 
 * 提供店铺基本信息管理、资质上传、店铺状态管理等功能
 * 
 * @author PetShop
 * @date 2026-04-26
 */
@Tag(name = "商家端 - 店铺信息管理", description = "商家端店铺信息管理相关接口")
@RestController
@RequestMapping("/api/merchant/shop")
public class MerchantShopController {

    @Autowired
    private MerchantService merchantService;
    
    @Autowired
    private ShopQualificationService shopQualificationService;
    
    @Autowired
    private MerchantMapper merchantMapper;
    
    @Autowired
    private ShopQualificationMapper shopQualificationMapper;

    /**
     * 获取当前登录商家信息
     * 
     * @return 当前商家对象
     */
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

    // ==================== 店铺信息管理 ====================

    /**
     * 获取店铺信息
     * GET /api/merchant/shop/info
     * 
     * 获取当前登录商家的店铺详细信息
     * 
     * @return 统一响应格式，包含店铺信息
     */
    @Operation(summary = "获取店铺信息", description = "获取当前登录商家的店铺详细信息")
    @GetMapping("/info")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getShopInfo() {
        Merchant merchant = getCurrentMerchant();
        try {
            Map<String, Object> result = new HashMap<>();
            result.put("shop", merchant);
            
            // 获取资质信息
            List<ShopQualification> qualifications = shopQualificationMapper.selectList(
                new LambdaQueryWrapper<ShopQualification>()
                    .eq(ShopQualification::getMerchantId, merchant.getId())
            );
            result.put("qualifications", qualifications);
            
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取店铺信息失败：" + e.getMessage()));
        }
    }

    /**
     * 更新店铺信息
     * PUT /api/merchant/shop/info
     * 
     * 更新当前登录商家的店铺信息
     * 
     * @param merchant 更新的店铺信息
     * @return 统一响应格式，包含更新后的店铺信息
     */
    @Operation(summary = "更新店铺信息", description = "更新当前登录商家的店铺信息")
    @PutMapping("/info")
    public ResponseEntity<ApiResponse<Merchant>> updateShopInfo(@RequestBody Merchant merchant) {
        Merchant currentMerchant = getCurrentMerchant();
        try {
            merchant.setId(currentMerchant.getId());
            merchant.setPassword(currentMerchant.getPassword());
            merchant.setStatus(currentMerchant.getStatus());
            merchant.setCreatedAt(currentMerchant.getCreatedAt());
            merchant.setUpdatedAt(LocalDateTime.now());
            
            Merchant updatedMerchant = merchantService.update(merchant);
            return ResponseEntity.ok(ApiResponse.success("店铺信息更新成功", updatedMerchant));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新店铺信息失败：" + e.getMessage()));
        }
    }

    // ==================== 资质管理 ====================

    /**
     * 获取资质列表
     * GET /api/merchant/shop/qualifications
     * 
     * 获取当前商家的所有资质信息
     * 
     * @return 统一响应格式，包含资质列表
     */
    @Operation(summary = "获取资质列表", description = "获取当前商家的所有资质信息")
    @GetMapping("/qualifications")
    public ResponseEntity<ApiResponse<List<ShopQualification>>> getQualifications() {
        Merchant merchant = getCurrentMerchant();
        try {
            List<ShopQualification> qualifications = shopQualificationMapper.selectList(
                new LambdaQueryWrapper<ShopQualification>()
                    .eq(ShopQualification::getMerchantId, merchant.getId())
                    .orderByDesc(ShopQualification::getCreatedAt)
            );
            return ResponseEntity.ok(ApiResponse.success(qualifications));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取资质列表失败：" + e.getMessage()));
        }
    }

    /**
     * 上传资质
     * POST /api/merchant/shop/qualifications
     * 
     * 上传新的店铺资质
     * 
     * @param qualificationType 资质类型（1-营业执照，2-食品经营许可证，3-动物防疫合格证，4-其他）
     * @param qualificationName 资质名称
     * @param qualificationNumber 资质编号
     * @param issuingAuthority 发证机关
     * @param validFrom 有效期开始日期
     * @param validTo 有效期结束日期
     * @param file 资质图片文件
     * @return 统一响应格式，包含创建的资质信息
     */
    @Operation(summary = "上传资质", description = "上传新的店铺资质")
    @PostMapping("/qualifications")
    public ResponseEntity<ApiResponse<ShopQualification>> uploadQualification(
            @Parameter(description = "资质类型（1-营业执照，2-食品经营许可证，3-动物防疫合格证，4-其他）") 
            @RequestParam Integer qualificationType,
            @Parameter(description = "资质名称") 
            @RequestParam String qualificationName,
            @Parameter(description = "资质编号") 
            @RequestParam(required = false) String qualificationNumber,
            @Parameter(description = "发证机关") 
            @RequestParam(required = false) String issuingAuthority,
            @Parameter(description = "有效期开始日期") 
            @RequestParam(required = false) String validFrom,
            @Parameter(description = "有效期结束日期") 
            @RequestParam(required = false) String validTo,
            @Parameter(description = "资质图片文件") 
            @RequestParam("file") MultipartFile file) {
        Merchant merchant = getCurrentMerchant();
        try {
            if (qualificationType == null || !Arrays.asList(1, 2, 3, 4).contains(qualificationType)) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "资质类型无效，只能是：1-营业执照，2-食品经营许可证，3-动物防疫合格证，4-其他"));
            }
            
            if (qualificationName == null || qualificationName.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "资质名称不能为空"));
            }
            
            ShopQualification qualification = new ShopQualification();
            qualification.setMerchantId(merchant.getId().longValue());
            qualification.setShopId(merchant.getId().longValue());
            qualification.setQualificationType(qualificationType);
            qualification.setQualificationName(qualificationName);
            qualification.setQualificationNumber(qualificationNumber);
            qualification.setIssuingAuthority(issuingAuthority);
            
            if (validFrom != null && !validFrom.trim().isEmpty()) {
                qualification.setValidFrom(LocalDateTime.parse(validFrom + "T00:00:00"));
            }
            if (validTo != null && !validTo.trim().isEmpty()) {
                qualification.setValidTo(LocalDateTime.parse(validTo + "T00:00:00"));
            }
            
            if (file != null && !file.isEmpty()) {
                String fileUrl = saveQualificationFile(file);
                qualification.setQualificationImage(fileUrl);
            }
            
            qualification.setStatus(1);
            
            shopQualificationMapper.insert(qualification);
            
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("资质上传成功", qualification));
        } catch (BadRequestException e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error(400, e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "上传资质失败：" + e.getMessage()));
        }
    }

    /**
     * 更新资质
     * PUT /api/merchant/shop/qualifications/{id}
     * 
     * 更新店铺资质信息
     * 
     * @param id 资质 ID
     * @param qualification 更新的资质信息
     * @return 统一响应格式，包含更新后的资质信息
     */
    @Operation(summary = "更新资质", description = "更新店铺资质信息")
    @PutMapping("/qualifications/{id}")
    public ResponseEntity<ApiResponse<ShopQualification>> updateQualification(
            @Parameter(description = "资质 ID") @PathVariable Long id,
            @RequestBody ShopQualification qualification) {
        Merchant merchant = getCurrentMerchant();
        try {
            ShopQualification existingQualification = shopQualificationMapper.selectById(id);
            if (existingQualification == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "资质不存在"));
            }
            
            if (!existingQualification.getMerchantId().equals(merchant.getId().longValue())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此资质"));
            }
            
            qualification.setId(id);
            qualification.setMerchantId(merchant.getId().longValue());
            qualification.setShopId(existingQualification.getShopId());
            qualification.setStatus(existingQualification.getStatus());
            qualification.setCreatedAt(existingQualification.getCreatedAt());
            qualification.setUpdatedAt(LocalDateTime.now());
            
            shopQualificationMapper.updateById(qualification);
            
            return ResponseEntity.ok(ApiResponse.success("资质更新成功", qualification));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新资质失败：" + e.getMessage()));
        }
    }

    /**
     * 删除资质
     * DELETE /api/merchant/shop/qualifications/{id}
     * 
     * 删除店铺资质
     * 
     * @param id 资质 ID
     * @return 统一响应格式
     */
    @Operation(summary = "删除资质", description = "删除店铺资质")
    @DeleteMapping("/qualifications/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteQualification(
            @Parameter(description = "资质 ID") @PathVariable Long id) {
        Merchant merchant = getCurrentMerchant();
        try {
            ShopQualification qualification = shopQualificationMapper.selectById(id);
            if (qualification == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(ApiResponse.error(404, "资质不存在"));
            }
            
            if (!qualification.getMerchantId().equals(merchant.getId().longValue())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(ApiResponse.error(403, "无权操作此资质"));
            }
            
            shopQualificationMapper.deleteById(id);
            
            return ResponseEntity.ok(ApiResponse.success("资质删除成功", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "删除资质失败：" + e.getMessage()));
        }
    }

    /**
     * 保存资质文件
     * 
     * @param file 上传的文件
     * @return 文件访问 URL
     */
    private String saveQualificationFile(MultipartFile file) {
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        String filename = "qualification_" + System.currentTimeMillis() + extension;
        String filepath = "/uploads/qualifications/" + filename;
        
        try {
            java.io.File targetFile = new java.io.File(filepath);
            targetFile.getParentFile().mkdirs();
            file.transferTo(targetFile);
            return "/api/files" + filepath;
        } catch (Exception e) {
            throw new BadRequestException("文件上传失败：" + e.getMessage());
        }
    }

    // ==================== 店铺状态管理 ====================

    /**
     * 更新店铺状态
     * PUT /api/merchant/shop/status
     * 
     * 更新店铺营业状态（营业中/休息中）
     * 
     * @param request 包含 isOpen 字段的请求体
     * @return 统一响应格式，包含更新后的状态
     */
    @Operation(summary = "更新店铺状态", description = "更新店铺营业状态（营业中/休息中）")
    @PutMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateShopStatus(
            @RequestBody Map<String, Object> request) {
        Merchant merchant = getCurrentMerchant();
        try {
            Boolean isOpen = (Boolean) request.get("isOpen");
            if (isOpen == null) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error(400, "isOpen 参数不能为空"));
            }
            
            String newStatus = isOpen ? "approved" : "disabled";
            Merchant updatedMerchant = new Merchant();
            updatedMerchant.setId(merchant.getId());
            updatedMerchant.setStatus(newStatus);
            merchantService.update(updatedMerchant);
            
            Map<String, Object> result = new HashMap<>();
            result.put("isOpen", isOpen);
            result.put("status", newStatus);
            
            return ResponseEntity.ok(ApiResponse.success(isOpen ? "店铺已开启营业" : "店铺已关闭休息", result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "更新店铺状态失败：" + e.getMessage()));
        }
    }

    /**
     * 获取店铺状态
     * GET /api/merchant/shop/status
     * 
     * 获取当前店铺的营业状态
     * 
     * @return 统一响应格式，包含店铺状态
     */
    @Operation(summary = "获取店铺状态", description = "获取当前店铺的营业状态")
    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getShopStatus() {
        Merchant merchant = getCurrentMerchant();
        try {
            Map<String, Object> result = new HashMap<>();
            result.put("isOpen", "approved".equals(merchant.getStatus()));
            result.put("status", merchant.getStatus());
            result.put("statusText", getStatusText(merchant.getStatus()));
            
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error(500, "获取店铺状态失败：" + e.getMessage()));
        }
    }

    /**
     * 获取状态文本描述
     * 
     * @param status 状态值
     * @return 状态文本
     */
    private String getStatusText(String status) {
        switch (status) {
            case "pending":
                return "待审核";
            case "approved":
                return "营业中";
            case "rejected":
                return "已拒绝";
            case "disabled":
                return "休息中";
            default:
                return "未知状态";
        }
    }
}
