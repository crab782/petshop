package com.petshop.entity.pms;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMin;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 违规记录实体
 * 用于记录和处理商家服务违规行为
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("pms_violation_record")
@Schema(description = "违规记录实体")
public class PmsViolationRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "违规记录 ID")
    private Integer id;

    @NotNull(message = "商家 ID 不能为空")
    @TableField("merchant_id")
    @Schema(description = "商家 ID")
    private Integer merchantId;

    @TableField("service_id")
    @Schema(description = "服务 ID")
    private Integer serviceId;

    @NotBlank(message = "违规类型不能为空")
    @Size(max = 100, message = "违规类型长度不能超过 100 个字符")
    @TableField("violation_type")
    @Schema(description = "违规类型")
    private String violationType;

    @NotBlank(message = "违规描述不能为空")
    @TableField("description")
    @Schema(description = "违规描述")
    private String description;

    @TableField("evidence")
    @Schema(description = "证据材料（JSON 格式或 URL）")
    private String evidence;

    @TableField("status")
    @Schema(description = "处理状态：pending-待处理，investigating-调查中，penalized-已处罚，closed-已关闭")
    private String status = "pending";

    @Size(max = 100, message = "处罚类型长度不能超过 100 个字符")
    @TableField("penalty_type")
    @Schema(description = "处罚类型（警告、罚款、下架、封禁等）")
    private String penaltyType;

    @DecimalMin(value = "0.00", message = "罚款金额不能小于 0")
    @TableField("penalty_amount")
    @Schema(description = "罚款金额")
    private BigDecimal penaltyAmount;

    @TableField("reporter_id")
    @Schema(description = "举报人 ID")
    private Integer reporterId;

    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @TableField(value = "updated_at", fill = FieldFill.INSERT_UPDATE)
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
