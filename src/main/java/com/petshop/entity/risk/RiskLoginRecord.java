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
 * 登录记录实体
 * 用于记录用户登录信息
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_login_record")
@Schema(description = "登录记录")
public class RiskLoginRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 用户 ID
     */
    @TableField("user_id")
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 实体类型
     */
    @TableField("entity_type")
    @Schema(description = "实体类型：user/merchant/admin")
    private String entityType;

    /**
     * 登录方式
     */
    @TableField("login_type")
    @Schema(description = "登录方式：password/sms/email/oauth/token")
    private String loginType;

    /**
     * IP 地址
     */
    @TableField("ip_address")
    @Schema(description = "IP 地址")
    private String ipAddress;

    /**
     * 地理位置
     */
    @TableField("location")
    @Schema(description = "地理位置")
    private String location;

    /**
     * 设备信息
     */
    @TableField("device_info")
    @Schema(description = "设备信息")
    private String deviceInfo;

    /**
     * 浏览器信息
     */
    @TableField("browser")
    @Schema(description = "浏览器信息")
    private String browser;

    /**
     * 登录状态
     */
    @TableField("login_status")
    @Schema(description = "登录状态：success/failed/blocked")
    private String loginStatus;

    /**
     * 失败原因
     */
    @TableField("failure_reason")
    @Schema(description = "失败原因")
    private String failureReason;

    /**
     * 是否高风险
     */
    @TableField("is_risky")
    @Schema(description = "是否高风险")
    private Boolean isRisky;

    /**
     * 风险评分
     */
    @TableField("risk_score")
    @Schema(description = "风险评分")
    private BigDecimal riskScore;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
