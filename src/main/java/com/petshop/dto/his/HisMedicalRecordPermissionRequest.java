package com.petshop.dto.his;

import lombok.Data;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * HIS 病历权限授予请求 DTO
 */
@Data
public class HisMedicalRecordPermissionRequest {

    /**
     * 用户 ID
     */
    @NotNull(message = "用户 ID 不能为空")
    private Long userId;

    /**
     * 用户类型（doctor-医生，nurse-护士，admin-管理员）
     */
    @NotBlank(message = "用户类型不能为空")
    private String userType;

    /**
     * 权限类型（read-只读，write-读写，full-完全控制）
     */
    @NotBlank(message = "权限类型不能为空")
    private String permissionType;

    /**
     * 过期时间
     */
    private java.time.LocalDateTime expireAt;
}
