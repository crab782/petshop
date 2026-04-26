package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 攻击事件记录实体
 * 用于记录各类网络攻击事件
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_attack_record")
@Schema(description = "攻击事件记录")
public class RiskAttackRecord implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 攻击类型
     */
    @TableField("attack_type")
    @Schema(description = "攻击类型：sql_injection/xss/csrf/rce/path_traversal/brute_force/scanner/exploit")
    private String attackType;

    /**
     * 攻击级别
     */
    @TableField("attack_level")
    @Schema(description = "攻击级别：low/medium/high/critical")
    private String attackLevel;

    /**
     * 攻击源 IP
     */
    @TableField("source_ip")
    @Schema(description = "攻击源 IP")
    private String sourceIp;

    /**
     * 目标 URL
     */
    @TableField("target_url")
    @Schema(description = "目标 URL")
    private String targetUrl;

    /**
     * 攻击载荷
     */
    @TableField("attack_payload")
    @Schema(description = "攻击载荷")
    private String attackPayload;

    /**
     * 防御动作
     */
    @TableField("defense_action")
    @Schema(description = "防御动作：blocked/logged/redirected/rate_limited")
    private String defenseAction;

    /**
     * 是否成功
     */
    @TableField("success")
    @Schema(description = "是否成功")
    private Boolean success;

    /**
     * 证据（JSON）
     */
    @TableField("evidence")
    @Schema(description = "证据（JSON）")
    private String evidence;

    /**
     * 状态
     */
    @TableField("status")
    @Schema(description = "状态：new/analyzing/mitigated/resolved")
    private String status;

    /**
     * 创建时间
     */
    @TableField(value = "created_at", fill = FieldFill.INSERT)
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
