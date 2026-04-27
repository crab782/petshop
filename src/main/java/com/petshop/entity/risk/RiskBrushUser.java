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
 * 刷单风险用户实体
 * 用于存储和管理刷单风险用户
 * 对应数据库表：risk_brush_user
 *
 * @author PetShop
 * @since 2026-04-27
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_brush_user")
@Schema(description = "刷单风险用户")
public class RiskBrushUser implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * IP 地址
     */
    @TableField("ip_address")
    @Schema(description = "IP 地址")
    private String ipAddress;

    /**
     * 设备 ID
     */
    @TableField("device_id")
    @Schema(description = "设备 ID")
    private String deviceId;

    /**
     * 风险评分（0-100）
     */
    @TableField("risk_score")
    @Schema(description = "风险评分（0-100）")
    private BigDecimal riskScore;

    /**
     * 风险等级
     */
    @TableField("risk_level")
    @Schema(description = "风险等级：low/medium/high/critical")
    private String riskLevel;

    /**
     * 被检测次数
     */
    @TableField("detection_count")
    @Schema(description = "被检测次数")
    private Integer detectionCount;

    /**
     * 关联用户 ID 列表（JSON）
     */
    @TableField("related_user_ids")
    @Schema(description = "关联用户 ID 列表（JSON）")
    private String relatedUserIds;

    /**
     * 关联订单 ID 列表（JSON）
     */
    @TableField("related_order_ids")
    @Schema(description = "关联订单 ID 列表（JSON）")
    private String relatedOrderIds;

    /**
     * 模式类型
     */
    @TableField("pattern_type")
    @Schema(description = "模式类型：ip_clustering/device_clustering/frequency_abnormal/pattern_abnormal")
    private String patternType;

    /**
     * 模式描述
     */
    @TableField("pattern_description")
    @Schema(description = "模式描述")
    private String patternDescription;

    /**
     * 是否列入黑名单
     */
    @TableField("blacklisted")
    @Schema(description = "是否列入黑名单")
    private Boolean blacklisted;

    /**
     * 拉黑时间
     */
    @TableField("blacklisted_at")
    @Schema(description = "拉黑时间")
    private LocalDateTime blacklistedAt;

    /**
     * 拉黑原因
     */
    @TableField("blacklist_reason")
    @Schema(description = "拉黑原因")
    private String blacklistReason;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/confirmed/false_positive/appealed")
    private String status;

    /**
     * 处理人 ID
     */
    @TableField("handler_id")
    @Schema(description = "处理人 ID")
    private Integer handlerId;

    /**
     * 处理意见
     */
    @TableField("handle_opinion")
    @Schema(description = "处理意见")
    private String handleOpinion;

    /**
     * 处理时间
     */
    @TableField("handled_at")
    @Schema(description = "处理时间")
    private LocalDateTime handledAt;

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
