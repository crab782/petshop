package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 资料权限实体类
 * 用于控制资料的访问权限
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("document_permission")
public class DocumentPermission implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    /**
     * 权限 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;
    
    /**
     * 资料 ID
     */
    @TableField("document_id")
    private Integer documentId;
    
    /**
     * 资料类型（oa_document, product, service 等）
     */
    @TableField("document_type")
    private String documentType;
    
    /**
     * 权限类型：public-公开，private-私密，assigned-指定人员
     */
    @TableField("permission_type")
    private String permissionType;
    
    /**
     * 创建人/上传人 ID
     */
    @TableField("creator_id")
    private Integer creatorId;
    
    /**
     * 商家 ID
     */
    @TableField("merchant_id")
    private Integer merchantId;
    
    /**
     * 被授权的用户 ID 列表（逗号分隔，仅 assigned 类型使用）
     */
    @TableField("authorized_user_ids")
    private String authorizedUserIds;
    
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
