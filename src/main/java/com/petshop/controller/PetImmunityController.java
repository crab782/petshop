package com.petshop.controller;

import com.petshop.dto.PetImmunityDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.PetImmunity;
import com.petshop.security.service.TokenService;
import com.petshop.service.PetImmunityService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

/**
 * 宠物免疫管理控制器
 * 提供宠物免疫记录的添加、查询、更新、删除等 API 接口
 */
@RestController
@RequestMapping("/api/compliance/pet-immunity")
@Slf4j
@Tag(name = "宠物免疫管理", description = "宠物免疫记录相关 API")
public class PetImmunityController {

    @Autowired
    private PetImmunityService petImmunityService;

    @Autowired
    private TokenService tokenService;

    /**
     * 添加免疫记录
     *
     * @param petImmunity 免疫记录信息
     * @param request HTTP 请求（用于获取 Token）
     * @return 创建成功的免疫记录
     */
    @PostMapping
    @Operation(summary = "添加免疫记录", description = "创建新的宠物免疫记录")
    public ApiResponse<PetImmunityDTO> addImmunity(
            @RequestBody PetImmunity petImmunity,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            if (petImmunity.getPetId() == null) {
                return ApiResponse.error(400, "宠物 ID 不能为空");
            }

            if (petImmunity.getVaccineName() == null || petImmunity.getVaccineName().isEmpty()) {
                return ApiResponse.error(400, "疫苗名称不能为空");
            }

            if (petImmunity.getImmunityDate() == null) {
                petImmunity.setImmunityDate(LocalDateTime.now());
            }

            PetImmunity created = petImmunityService.addImmunity(petImmunity);
            PetImmunityDTO dto = convertToDTO(created);

            return ApiResponse.success("免疫记录添加成功", dto);
        } catch (IllegalArgumentException e) {
            log.error("添加免疫记录失败：{}", e.getMessage());
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            log.error("添加免疫记录失败：{}", e.getMessage());
            return ApiResponse.error("添加失败：" + e.getMessage());
        }
    }

    /**
     * 查询宠物免疫记录
     *
     * @param petId 宠物 ID
     * @param request HTTP 请求
     * @return 免疫记录列表
     */
    @GetMapping("/pet/{petId}")
    @Operation(summary = "查询宠物免疫记录", description = "根据宠物 ID 查询免疫记录列表")
    public ApiResponse<List<PetImmunityDTO>> getImmunitiesByPetId(
            @Parameter(description = "宠物 ID") @PathVariable Integer petId,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            List<PetImmunity> immunities = petImmunityService.getByPetId(petId);
            List<PetImmunityDTO> dtoList = immunities.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ApiResponse.success(dtoList);
        } catch (Exception e) {
            log.error("查询宠物免疫记录失败：{}", e.getMessage());
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
    }

    /**
     * 查询到期免疫
     *
     * @param days 天数（查询多少天内到期的记录）
     * @param request HTTP 请求
     * @return 即将到期的免疫记录列表
     */
    @GetMapping("/due")
    @Operation(summary = "查询到期免疫", description = "查询即将到期的免疫记录")
    public ApiResponse<List<PetImmunityDTO>> getDueImmunities(
            @Parameter(description = "天数，查询多少天内到期的记录") @RequestParam(defaultValue = "30") Integer days,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            List<PetImmunity> immunities = petImmunityService.getDueImmunities(days);
            List<PetImmunityDTO> dtoList = immunities.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());

            return ApiResponse.success(dtoList);
        } catch (Exception e) {
            log.error("查询到期免疫失败：{}", e.getMessage());
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
    }

    /**
     * 更新免疫记录
     *
     * @param id 免疫记录 ID
     * @param petImmunity 免疫记录信息
     * @param request HTTP 请求
     * @return 更新后的免疫记录
     */
    @PutMapping("/{id}")
    @Operation(summary = "更新免疫记录", description = "更新免疫记录信息")
    public ApiResponse<PetImmunityDTO> updateImmunity(
            @Parameter(description = "免疫记录 ID") @PathVariable Integer id,
            @RequestBody PetImmunity petImmunity,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetImmunity existing = petImmunityService.getById(id);
            if (existing == null) {
                return ApiResponse.error(404, "免疫记录不存在");
            }

            petImmunity.setId(id);
            petImmunity.setPetId(existing.getPetId());
            petImmunity.setCreatedAt(existing.getCreatedAt());

            PetImmunity updated = petImmunityService.updateImmunity(petImmunity);
            PetImmunityDTO dto = convertToDTO(updated);

            return ApiResponse.success("免疫记录更新成功", dto);
        } catch (Exception e) {
            log.error("更新免疫记录失败：{}", e.getMessage());
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    /**
     * 删除免疫记录
     *
     * @param id 免疫记录 ID
     * @param request HTTP 请求
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除免疫记录", description = "删除免疫记录")
    public ApiResponse<Void> deleteImmunity(
            @Parameter(description = "免疫记录 ID") @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetImmunity immunity = petImmunityService.getById(id);
            if (immunity == null) {
                return ApiResponse.error(404, "免疫记录不存在");
            }

            petImmunityService.removeById(id);
            return ApiResponse.success("删除成功", null);
        } catch (Exception e) {
            log.error("删除免疫记录失败：{}", e.getMessage());
            return ApiResponse.error("删除失败：" + e.getMessage());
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
     * @param petImmunity 免疫记录实体
     * @return 免疫记录 DTO
     */
    private PetImmunityDTO convertToDTO(PetImmunity petImmunity) {
        return PetImmunityDTO.builder()
                .id(petImmunity.getId())
                .petId(petImmunity.getPetId())
                .vaccineName(petImmunity.getVaccineName())
                .vaccineBatch(petImmunity.getVaccineBatch())
                .immunityDate(petImmunity.getImmunityDate())
                .validityPeriod(petImmunity.getValidityPeriod())
                .nextImmunityDate(petImmunity.getNextImmunityDate())
                .veterinaryId(petImmunity.getVeterinaryId())
                .immunityCertificate(petImmunity.getImmunityCertificate())
                .isValid(petImmunity.getIsValid())
                .createdAt(petImmunity.getCreatedAt())
                .build();
    }
}
