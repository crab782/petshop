package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 安全事件记录实体
 * 用于记录各类安全事件
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_security_event")
@Schema(description = "安全事件记录")
public class RiskSecurityEvent implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 事件类型
     */
    @TableField("event_type")
    @Schema(description = "事件类型：unauthorized_access/data_leak/malware/ddos/intrusion/privilege_escalation/config_change")
    private String eventType;

    /**
     * 事件级别
     */
    @TableField("event_level")
    @Schema(description = "事件级别：low/medium/high/critical")
    private String eventLevel;

    /**
     * 来源 IP
     */
    @TableField("source_ip")
    @Schema(description = "来源 IP")
    private String sourceIp;

    /**
     * 目标 URL
     */
    @TableField("target_url")
    @Schema(description = "目标 URL")
    private String targetUrl;

    /**
     * 关联用户 ID
     */
    @TableField("user_id")
    @Schema(description = "关联用户 ID")
    private Integer userId;

    /**
     * 会话 ID
     */
    @TableField("session_id")
    @Schema(description = "会话 ID")
    private String sessionId;

    /**
     * 事件描述
     */
    @TableField("description")
    @Schema(description = "事件描述")
    private String description;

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
    @Schema(description = "状态：pending/investigating/contained/resolved/closed")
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
