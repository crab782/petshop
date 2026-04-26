package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 服务审核实体
 * 用于平台管理员对商家提交的服务进行审核管理
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_service_audit")
@Schema(description = "服务审核实体")
public class PmsServiceAudit implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "审核 ID")
    private Integer id;

    @NotNull(message = "服务 ID 不能为空")
    @TableField("service_id")
    @Schema(description = "服务 ID")
    private Integer serviceId;

    @NotNull(message = "商家 ID 不能为空")
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    @NotNull(message = "审核类型不能为空")
    @TableField("audit_type")
    @Schema(description = "审核类型：new-新增，modify-变更，offline-下架")
    private String auditType;

    @TableField("status")
    @Schema(description = "审核状态：pending-待审核，approved-通过，rejected-拒绝")
    private String status = "pending";

    @TableField("reason")
    @Schema(description = "审核结果说明")
    private String reason;

    @TableField("auditor_id")
    @Schema(description = "审核人 ID")
    private Integer auditorId;

    @TableField(value = "audit_time")
    @Schema(description = "审核时间")
    private LocalDateTime auditTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
