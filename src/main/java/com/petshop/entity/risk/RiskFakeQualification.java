package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 虚假资质记录实体
 * 用于记录检测到的虚假资质信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_fake_qualification")
@Schema(description = "虚假资质记录")
public class RiskFakeQualification implements Serializable {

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
     * 造假类型
     */
    @TableField("fake_type")
    @Schema(description = "造假类型：forged/altered/expired/revoked/mismatched")
    private String fakeType;

    /**
     * 检测方法
     */
    @TableField("detection_method")
    @Schema(description = "检测方法：manual/ocr/ai/verification/report")
    private String detectionMethod;

    /**
     * 置信度（0-100）
     */
    @TableField("confidence_score")
    @Schema(description = "置信度（0-100）")
    private BigDecimal confidenceScore;

    /**
     * 证据（JSON）
     */
    @TableField("evidence")
    @Schema(description = "证据（JSON）")
    private String evidence;

    /**
     * 处罚类型
     */
    @TableField("penalty_type")
    @Schema(description = "处罚类型：warning/fine/suspension/ban/legal")
    private String penaltyType;

    /**
     * 处罚金额
     */
    @TableField("penalty_amount")
    @Schema(description = "处罚金额")
    private BigDecimal penaltyAmount;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/confirmed/appealed/resolved")
    private String status;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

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
