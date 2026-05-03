package com.petshop.controller;

import com.petshop.dto.PetChipDTO;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.PetChip;
import com.petshop.security.service.TokenService;
import com.petshop.service.PetChipService;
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

/**
 * 宠物芯片管理控制器
 * 提供宠物芯片的录入、查询、更新、删除等 API 接口
 */
@RestController
@RequestMapping("/api/compliance/pet-chip")
@Slf4j
@Tag(name = "宠物芯片管理", description = "宠物芯片相关 API")
public class PetChipController {

    @Autowired
    private PetChipService petChipService;

    @Autowired
    private TokenService tokenService;

    /**
     * 录入芯片
     *
     * @param petChip 芯片信息
     * @param request HTTP 请求（用于获取 Token）
     * @return 创建成功的芯片信息
     */
    @PostMapping
    @Operation(summary = "录入芯片", description = "创建新的宠物芯片记录")
    public ApiResponse<PetChipDTO> createChip(
            @RequestBody PetChip petChip,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            Map<String, Object> validationResult = petChipService.validateChipCode(petChip.getChipCode());
            if (!(Boolean) validationResult.get("valid")) {
                return ApiResponse.error(400, "芯片编码格式不正确，应为 15 位数字");
            }

            petChip.setCreatedAt(LocalDateTime.now());
            petChip.setUpdatedAt(LocalDateTime.now());

            PetChip created = petChipService.create(petChip);
            PetChipDTO dto = convertToDTO(created);

            return ApiResponse.success("芯片录入成功", dto);
        } catch (IllegalArgumentException e) {
            log.error("录入芯片失败：{}", e.getMessage());
            return ApiResponse.error(400, e.getMessage());
        } catch (Exception e) {
            log.error("录入芯片失败：{}", e.getMessage());
            return ApiResponse.error("录入失败：" + e.getMessage());
        }
    }

    /**
     * 查询芯片
     *
     * @param id 芯片 ID
     * @param request HTTP 请求
     * @return 芯片详情
     */
    @GetMapping("/{id}")
    @Operation(summary = "查询芯片", description = "根据 ID 查询芯片信息")
    public ApiResponse<PetChipDTO> getChip(
            @Parameter(description = "芯片 ID") @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip petChip = petChipService.getById(id);
            if (petChip == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            PetChipDTO dto = convertToDTO(petChip);
            return ApiResponse.success(dto);
        } catch (Exception e) {
            log.error("查询芯片失败：{}", e.getMessage());
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
    }

    /**
     * 按编码查询芯片
     *
     * @param chipCode 芯片编码
     * @param request HTTP 请求
     * @return 芯片详情
     */
    @GetMapping("/code/{chipCode}")
    @Operation(summary = "按编码查询芯片", description = "根据芯片编码查询芯片信息")
    public ApiResponse<PetChipDTO> getChipByCode(
            @Parameter(description = "芯片编码") @PathVariable String chipCode,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip petChip = petChipService.getChipByCode(chipCode);
            if (petChip == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            PetChipDTO dto = convertToDTO(petChip);
            return ApiResponse.success(dto);
        } catch (Exception e) {
            log.error("按编码查询芯片失败：{}", e.getMessage());
            return ApiResponse.error("查询失败：" + e.getMessage());
        }
    }

    /**
     * 更新芯片
     *
     * @param id 芯片 ID
     * @param petChip 芯片信息
     * @param request HTTP 请求
     * @return 更新后的芯片信息
     */
    @PutMapping("/{id}")
    @Operation(summary = "更新芯片", description = "更新芯片信息")
    public ApiResponse<PetChipDTO> updateChip(
            @Parameter(description = "芯片 ID") @PathVariable Integer id,
            @RequestBody PetChip petChip,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip existing = petChipService.getById(id);
            if (existing == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            petChip.setId(id);
            petChip.setChipCode(existing.getChipCode());
            petChip.setCreatedAt(existing.getCreatedAt());
            petChip.setUpdatedAt(LocalDateTime.now());

            petChipService.updateById(petChip);
            PetChip updated = petChipService.getById(id);
            PetChipDTO dto = convertToDTO(updated);

            return ApiResponse.success("芯片信息更新成功", dto);
        } catch (Exception e) {
            log.error("更新芯片失败：{}", e.getMessage());
            return ApiResponse.error("更新失败：" + e.getMessage());
        }
    }

    /**
     * 删除芯片
     *
     * @param id 芯片 ID
     * @param request HTTP 请求
     * @return 删除结果
     */
    @DeleteMapping("/{id}")
    @Operation(summary = "删除芯片", description = "删除芯片记录")
    public ApiResponse<Void> deleteChip(
            @Parameter(description = "芯片 ID") @PathVariable Integer id,
            HttpServletRequest request) {
        try {
            Integer userId = getUserIdFromToken(request);
            if (userId == null) {
                return ApiResponse.error(401, "未授权访问");
            }

            PetChip petChip = petChipService.getById(id);
            if (petChip == null) {
                return ApiResponse.error(404, "芯片信息不存在");
            }

            petChipService.removeById(id);
            return ApiResponse.success("删除成功", null);
        } catch (Exception e) {
            log.error("删除芯片失败：{}", e.getMessage());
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
     * @param petChip 芯片实体
     * @return 芯片 DTO
     */
    private PetChipDTO convertToDTO(PetChip petChip) {
        return PetChipDTO.builder()
                .id(petChip.getId())
                .chipCode(petChip.getChipCode())
                .petId(petChip.getPetId())
                .implantDate(petChip.getImplantDate())
                .implantLocation(petChip.getImplantLocation())
                .chipBrand(petChip.getChipBrand())
                .isActive(petChip.getIsActive())
                .createdAt(petChip.getCreatedAt())
                .updatedAt(petChip.getUpdatedAt())
                .build();
    }
}
