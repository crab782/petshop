package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 资质到期提醒实体
 * 用于记录资质到期提醒信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_qualification_expiry")
@Schema(description = "资质到期提醒")
public class RiskQualificationExpiry implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 资质 ID
     */
    @TableField("qualification_id")
    @Schema(description = "资质 ID")
    private Integer qualificationId;

    /**
     * 实体类型
     */
    @TableField("entity_type")
    @Schema(description = "实体类型：merchant/product/service")
    private String entityType;

    /**
     * 实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "实体 ID")
    private Integer entityId;

    /**
     * 到期日期
     */
    @TableField("expiry_date")
    @Schema(description = "到期日期")
    private LocalDate expiryDate;

    /**
     * 提前提醒天数
     */
    @TableField("reminder_days")
    @Schema(description = "提前提醒天数")
    private Integer reminderDays;

    /**
     * 是否已发送提醒
     */
    @TableField("reminder_sent")
    @Schema(description = "是否已发送提醒")
    private Boolean reminderSent;

    /**
     * 提醒发送时间
     */
    @TableField("reminder_sent_at")
    @Schema(description = "提醒发送时间")
    private LocalDateTime reminderSentAt;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/sent/renewed/expired/ignored")
    private String status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
