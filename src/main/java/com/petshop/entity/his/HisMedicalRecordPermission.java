package com.petshop.entity.his;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * HIS 病历权限实体类
 */
@Data
@TableName("his_medical_record_permission")
public class HisMedicalRecordPermission {

    /**
     * 权限 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    /**
     * 病历 ID
     */
    @TableField("medical_record_id")
    private Long medicalRecordId;

    /**
     * 用户 ID（医生/医护人员 ID）
     */
    @TableField("user_id")
    private Long userId;

    /**
     * 用户类型（doctor-医生，nurse-护士，admin-管理员）
     */
    @TableField("user_type")
    private String userType;

    /**
     * 权限类型（read-只读，write-读写，full-完全控制）
     */
    @TableField("permission_type")
    private String permissionType;

    /**
     * 授权人 ID
     */
    @TableField("granted_by")
    private Long grantedBy;

    /**
     * 授权时间
     */
    @TableField("granted_at")
    private LocalDateTime grantedAt;

    /**
     * 过期时间
     */
    @TableField("expire_at")
    private LocalDateTime expireAt;

    /**
     * 是否有效
     */
    @TableField("is_valid")
    private Boolean isValid = true;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
