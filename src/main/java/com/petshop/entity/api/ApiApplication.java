package com.petshop.entity.api;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * API应用实体类
 * 用于管理开放API的应用信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("api_application")
@Schema(description = "API应用")
public class ApiApplication implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键ID")
    private Integer id;

    /**
     * 应用名称
     */
    @TableField("name")
    @Schema(description = "应用名称")
    private String name;

    /**
     * 应用描述
     */
    @TableField("description")
    @Schema(description = "应用描述")
    private String description;

    /**
     * 应用类型：internal-内部应用，external-外部应用，partner-合作伙伴应用
     */
    @TableField("app_type")
    @Schema(description = "应用类型：internal-内部应用，external-外部应用，partner-合作伙伴应用")
    private String appType;

    /**
     * 应用所有者ID（用户ID或商家ID）
     */
    @TableField("owner_id")
    @Schema(description = "应用所有者ID")
    private Integer ownerId;

    /**
     * 所有者类型：user-用户，merchant-商家
     */
    @TableField("owner_type")
    @Schema(description = "所有者类型：user-用户，merchant-商家")
    private String ownerType;

    /**
     * 应用状态：pending-待审核，approved-已通过，rejected-已拒绝，suspended-已暂停
     */
    @TableField("status")
    @Schema(description = "应用状态：pending-待审核，approved-已通过，rejected-已拒绝，suspended-已暂停")
    private String status;

    /**
     * 回调URL
     */
    @TableField("callback_url")
    @Schema(description = "回调URL")
    private String callbackUrl;

    /**
     * 应用图标
     */
    @TableField("icon")
    @Schema(description = "应用图标")
    private String icon;

    /**
     * 应用官网
     */
    @TableField("website")
    @Schema(description = "应用官网")
    private String website;

    /**
     * 联系人
     */
    @TableField("contact_name")
    @Schema(description = "联系人")
    private String contactName;

    /**
     * 联系邮箱
     */
    @TableField("contact_email")
    @Schema(description = "联系邮箱")
    private String contactEmail;

    /**
     * 联系电话
     */
    @TableField("contact_phone")
    @Schema(description = "联系电话")
    private String contactPhone;

    /**
     * 审核人ID
     */
    @TableField("auditor_id")
    @Schema(description = "审核人ID")
    private Integer auditorId;

    /**
     * 审核时间
     */
    @TableField("audited_at")
    @Schema(description = "审核时间")
    private LocalDateTime auditedAt;

    /**
     * 审核意见
     */
    @TableField("audit_remark")
    @Schema(description = "审核意见")
    private String auditRemark;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
