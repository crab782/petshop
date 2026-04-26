package com.petshop.controller;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.PetIdentityDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.PetIdentity;
import com.petshop.security.service.TokenService;
import com.petshop.service.PetIdentityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 宠物身份管理控制器
 * 提供宠物身份档案的录入、查询、更新、删除等 API 接口
 */
@RestController
@RequestMapping("/api/compliance/pet-identity")
@Slf4j
@Tag(name = "宠物身份管理", description = "宠物身份档案相关 API")
public class PetIdentityController {

    @Autowired
    private PetIdentityService petIdentityService;

    @Autowired
    private TokenService tokenService;

    /**
     * 录入宠物身份
     *
     * @param petIdentity 宠物身份信息
     * @param request HTTP 请求（用于获取 Token）
     * @return 创建成功的宠物身份信息
     */
    @PostMapping
    @Operation(summary = "录入宠物身份", description = "创建新的宠物身份档案")
    public ApiResponse<PetIdentityDTO> createPetIdentity(
            @RequestBody PetIdentity petIdentity,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            petIdentity.setUserId(userId);
            petIdentity.setCreatedAt(LocalDateTime.now());
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity created = petIdentityService.create(petIdentity);
            PetIdentityDTO dto = convertToDTO(created);

            return ApiResponse.success("宠物身份录入成功", dto);
        } catch (Exception e) {
            log.error("录入宠物身份失败：{}", e.getMessage());
            return ApiResponse.error("录入失败：" + e.getMessage());
        }
    }

    /**
     * 查询宠物身份
     *
     * @param id 宠物身份 ID
     * @param request HTTP 请求
     * @return 宠物身份详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询宠物身份", description = "根据 ID 查询宠物身份档案详情")
    public ApiResponse<PetIdentityDTO> getPetIdentity(
            @Parameter(description = "宠物身份 ID") @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权访问该宠物身份档案");
            }

            PetIdentityDTO dto = convertToDTO(petIdentity);
            return ApiResponse.success(dto);
        } catch (Exception e) {
            log.error("查询宠物身份失败：{}", e.getMessage());
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
    }

    /**
     * 更新宠物身份
     *
     * @param id 宠物身份 ID
     * @param petIdentity 宠物身份信息
     * @param request HTTP 请求
     * @return 更新后的宠物身份信息
     */
    @PutMapping("/{id}")
    @Operation(summary = "更新宠物身份", description = "更新宠物身份档案信息")
    public ApiResponse<PetIdentityDTO> updatePetIdentity(
            @Parameter(description = "宠物身份 ID") @PathVariable Integer id,
            @RequestBody PetIdentity petIdentity,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity existing = petIdentityService.findById(id);
            if (existing == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!existing.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权修改该宠物身份档案");
            }

            petIdentity.setId(id);
            petIdentity.setUserId(existing.getUserId());
            petIdentity.setChipId(existing.getChipId());
            petIdentity.setIsLost(existing.getIsLost());
            petIdentity.setCreatedAt(existing.getCreatedAt());
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity updated = petIdentityService.update(petIdentity);
            PetIdentityDTO dto = convertToDTO(updated);

            return ApiResponse.success("宠物身份更新成功", dto);
        } catch (Exception e) {
            log.error("更新宠物身份失败：{}", e.getMessage());
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    /**
     * 删除宠物身份
     *
     * @param id 宠物身份 ID
     * @param request HTTP 请求
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除宠物身份", description = "删除宠物身份档案")
    public ApiResponse<Void> deletePetIdentity(
            @Parameter(description = "宠物身份 ID") @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权删除该宠物身份档案");
            }

            petIdentityService.delete(id);
            return ApiResponse.success("删除成功", null);
        } catch (Exception e) {
            log.error("删除宠物身份失败：{}", e.getMessage());
            return ApiResponse.error("删除失败：" + e.getMessage());
        }
    }

    /**
     * 搜索宠物身份（多条件）
     *
     * @param name 宠物名称（可选）
     * @param type 宠物类型（可选）
     * @param breed 宠物品种（可选）
     * @param minAge 最小年龄（可选）
     * @param maxAge 最大年龄（可选）
     * @param gender 性别（可选）
     * @param healthStatus 健康状况（可选）
     * @param isLost 是否走失（可选）
     * @param request HTTP 请求
     * @return 宠物身份列表
     */
    @GetMapping("/search")
    @Operation(summary = "搜索宠物身份", description = "多条件搜索宠物身份档案")
    public ApiResponse<List<PetIdentityDTO>> searchPetIdentities(
            @Parameter(description = "宠物名称") @RequestParam(required = false) String name,
            @Parameter(description = "宠物类型") @RequestParam(required = false) String type,
            @Parameter(description = "宠物品种") @RequestParam(required = false) String breed,
            @Parameter(description = "最小年龄（月）") @RequestParam(required = false) Integer minAge,
            @Parameter(description = "最大年龄（月）") @RequestParam(required = false) Integer maxAge,
            @Parameter(description = "性别") @RequestParam(required = false) String gender,
            @Parameter(description = "健康状况") @RequestParam(required = false) String healthStatus,
            @Parameter(description = "是否走失") @RequestParam(required = false) Boolean isLost,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            LambdaQueryWrapper<PetIdentity> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(PetIdentity::getUserId, userId);

            if (name != null && !name.isEmpty()) {
                wrapper.like(PetIdentity::getName, name);
            }
            if (type != null && !type.isEmpty()) {
                wrapper.eq(PetIdentity::getType, type);
            }
            if (breed != null && !breed.isEmpty()) {
                wrapper.eq(PetIdentity::getBreed, breed);
            }
            if (minAge != null) {
                wrapper.ge(PetIdentity::getAge, minAge);
            }
            if (maxAge != null) {
                wrapper.le(PetIdentity::getAge, maxAge);
            }
            if (gender != null && !gender.isEmpty()) {
                wrapper.eq(PetIdentity::getGender, gender);
            }
            if (healthStatus != null && !healthStatus.isEmpty()) {
                wrapper.eq(PetIdentity::getHealthStatus, healthStatus);
            }
            if (isLost != null) {
                wrapper.eq(PetIdentity::getIsLost, isLost);
            }

            wrapper.orderByDesc(PetIdentity::getCreatedAt);

            List<PetIdentity> list = petIdentityService.list(wrapper);
            List<PetIdentityDTO> dtoList = list.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ApiResponse.success(dtoList);
        } catch (Exception e) {
            log.error("搜索宠物身份失败：{}", e.getMessage());
            return ApiResponse.error("搜索失败：" + e.getMessage());
        }
    }

    /**
     * 录入芯片信息
     *
     * @param id 宠物身份 ID
     * @param chipId 芯片 ID
     * @param request HTTP 请求
     * @return 更新后的宠物身份信息
     */
    @PostMapping("/{id}/chip")
    @Operation(summary = "录入芯片信息", description = "为宠物身份档案关联芯片信息")
    public ApiResponse<PetIdentityDTO> addChipInfo(
            @Parameter(description = "宠物身份 ID") @PathVariable Integer id,
            @Parameter(description = "芯片 ID") @RequestParam Integer chipId,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权操作该宠物身份档案");
            }

            petIdentity.setChipId(chipId);
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity updated = petIdentityService.update(petIdentity);
            PetIdentityDTO dto = convertToDTO(updated);

            return ApiResponse.success("芯片信息录入成功", dto);
        } catch (Exception e) {
            log.error("录入芯片信息失败：{}", e.getMessage());
            return ApiResponse.error("录入失败：" + e.getMessage());
        }
    }

    /**
     * 生成电子档案
     *
     * @param id 宠物身份 ID
     * @param request HTTP 请求
     * @return 电子档案信息
     */
    @GetMapping("/{id}/archive")
    @Operation(summary = "生成电子档案", description = "生成宠物身份电子档案")
    public ApiResponse<Map<String, Object>> generateArchive(
            @Parameter(description = "宠物身份 ID") @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权访问该宠物身份档案");
            }

            Map<String, Object> archive = petIdentityService.generateArchive(id);
            return ApiResponse.success(archive);
        } catch (Exception e) {
            log.error("生成电子档案失败：{}", e.getMessage());
            return ApiResponse.error("生成失败：" + e.getMessage());
        }
    }

    /**
     * 丢失登记
     *
     * @param id 宠物身份 ID
     * @param lostInfo 丢失信息
     * @param request HTTP 请求
     * @return 更新后的宠物身份信息
     */
    @PutMapping("/{id}/lost")
    @Operation(summary = "丢失登记", description = "登记宠物丢失信息")
    public ApiResponse<PetIdentityDTO> registerLost(
            @Parameter(description = "宠物身份 ID") @PathVariable Integer id,
            @Parameter(description = "丢失备注") @RequestParam String notes,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetIdentity petIdentity = petIdentityService.findById(id);
            if (petIdentity == null) {
                return ApiResponse.error(404, "宠物身份档案不存在");
            }

            if (!petIdentity.getUserId().equals(userId)) {
                return ApiResponse.error(403, "无权操作该宠物身份档案");
            }

            petIdentity.setIsLost(true);
            petIdentity.setDescription(notes);
            petIdentity.setUpdatedAt(LocalDateTime.now());

            PetIdentity updated = petIdentityService.update(petIdentity);
            PetIdentityDTO dto = convertToDTO(updated);

            return ApiResponse.success("丢失登记成功", dto);
        } catch (Exception e) {
            log.error("丢失登记失败：{}", e.getMessage());
            return ApiResponse.error("登记失败：" + e.getMessage());
        }
    }

    /**
     * 从 Token 中获取用户 ID
     *
     * @param request HTTP 请求
     * @return 用户 ID
     */
    private Integer getUserIdFromToken(HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
            return tokenService.getUserIdFromToken(token);
        }
        return null;
    }

    /**
     * 将实体转换为 DTO
     *
     * @param petIdentity 宠物身份实体
     * @return 宠物身份 DTO
     */
    private PetIdentityDTO convertToDTO(PetIdentity petIdentity) {
        return PetIdentityDTO.builder()
                .id(petIdentity.getId())
                .userId(petIdentity.getUserId())
                .merchantId(petIdentity.getMerchantId())
                .name(petIdentity.getName())
                .type(petIdentity.getType())
                .breed(petIdentity.getBreed())
                .age(petIdentity.getAge())
                .gender(petIdentity.getGender())
                .color(petIdentity.getColor())
                .weight(petIdentity.getWeight())
                .healthStatus(petIdentity.getHealthStatus())
                .sterilizationStatus(petIdentity.getSterilizationStatus())
                .description(petIdentity.getDescription())
                .avatar(petIdentity.getAvatar())
                .isLost(petIdentity.getIsLost())
                .chipId(petIdentity.getChipId())
                .createdAt(petIdentity.getCreatedAt())
                .updatedAt(petIdentity.getUpdatedAt())
                .build();
    }
}
