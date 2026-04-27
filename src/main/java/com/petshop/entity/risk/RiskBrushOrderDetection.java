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
 * 刷单检测记录实体
 * 用于存储和管理刷单检测记录
 * 对应数据库表：risk_brush_order_detection
 *
 * @author PetShop
 * @since 2026-04-27
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_brush_order_detection")
@Schema(description = "刷单检测记录")
public class RiskBrushOrderDetection implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Long id;

    /**
     * 订单 ID
     */
    @TableField("order_id")
    @Schema(description = "订单 ID")
    private String orderId;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 设备 ID
     */
    @TableField("device_id")
    @Schema(description = "设备 ID")
    private String deviceId;

    /**
     * IP 地址
     */
    @TableField("ip_address")
    @Schema(description = "IP 地址")
    private String ipAddress;

    /**
     * 检测类型
     */
    @TableField("detection_type")
    @Schema(description = "检测类型：frequency/pattern/device/ip/behavior")
    private String detectionType;

    /**
     * 置信度（0-100）
     */
    @TableField("confidence_score")
    @Schema(description = "置信度（0-100）")
    private BigDecimal confidenceScore;

    /**
     * 关联订单列表（JSON）
     */
    @TableField("related_orders")
    @Schema(description = "关联订单列表（JSON）")
    private String relatedOrders;

    /**
     * 模式描述
     */
    @TableField("pattern_description")
    @Schema(description = "模式描述")
    private String patternDescription;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：pending/confirmed/false_positive/ignored")
    private String status;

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
