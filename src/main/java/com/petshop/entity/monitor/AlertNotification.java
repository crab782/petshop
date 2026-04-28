package com.petshop.entity.monitor;

import com.baomidou.mybatisplus.annotation.*;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 告警通知实体类
 * 用于记录告警通知发送记录
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("alert_notification")
@Schema(description = "告警通知")
public class AlertNotification implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    @TableId(value = "id", type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 告警日志 ID
     */
    @TableField("alert_log_id")
    @Schema(description = "告警日志 ID")
    private Integer alertLogId;

    /**
     * 告警规则 ID
     */
    @TableField("rule_id")
    @Schema(description = "告警规则 ID")
    private Integer ruleId;

    /**
     * 通知渠道：email-邮件，sms-短信，push-推送，webhook-Webhook，wechat-微信
     */
    @TableField("channel")
    @Schema(description = "通知渠道：email-邮件，sms-短信，push-推送，webhook-Webhook，wechat-微信")
    private String channel;

    /**
     * 接收人类型：user-用户，merchant-商家，admin-管理员，role-角色，group-群组
     */
    @TableField("receiver_type")
    @Schema(description = "接收人类型：user-用户，merchant-商家，admin-管理员，role-角色，group-群组")
    private String receiverType;

    /**
     * 接收人 ID
     */
    @TableField("receiver_id")
    @Schema(description = "接收人 ID")
    private Integer receiverId;

    /**
     * 接收人名称
     */
    @TableField("receiver_name")
    @Schema(description = "接收人名称")
    private String receiverName;

    /**
     * 接收人联系方式（邮箱/手机号等）
     */
    @TableField("receiver_contact")
    @Schema(description = "接收人联系方式（邮箱/手机号等）")
    private String receiverContact;

    /**
     * 通知标题
     */
    @TableField("notify_title")
    @Schema(description = "通知标题")
    private String notifyTitle;

    /**
     * 通知内容
     */
    @TableField("notify_content")
    @Schema(description = "通知内容")
    private String notifyContent;

    /**
     * 通知模板 ID
     */
    @TableField("template_id")
    @Schema(description = "通知模板 ID")
    private Integer templateId;

    /**
     * 通知参数（JSON格式）
     */
    @TableField("template_params")
    @Schema(description = "通知参数（JSON格式）")
    private String templateParams;

    /**
     * 发送状态：pending-待发送，sending-发送中，sent-已发送，failed-发送失败
     */
    @TableField("send_status")
    @Schema(description = "发送状态：pending-待发送，sending-发送中，sent-已发送，failed-发送失败")
    private String sendStatus;

    /**
     * 发送时间
     */
    @TableField("send_time")
    @Schema(description = "发送时间")
    private LocalDateTime sendTime;

    /**
     * 重试次数
     */
    @TableField("retry_count")
    @Schema(description = "重试次数")
    private Integer retryCount;

    /**
     * 最大重试次数
     */
    @TableField("max_retry")
    @Schema(description = "最大重试次数")
    private Integer maxRetry;

    /**
     * 下次重试时间
     */
    @TableField("next_retry_time")
    @Schema(description = "下次重试时间")
    private LocalDateTime nextRetryTime;

    /**
     * 失败原因
     */
    @TableField("fail_reason")
    @Schema(description = "失败原因")
    private String failReason;

    /**
     * 第三方响应（JSON格式）
     */
    @TableField("third_party_response")
    @Schema(description = "第三方响应（JSON格式）")
    private String thirdPartyResponse;

    /**
     * 阅读状态：0-未读，1-已读
     */
    @TableField("read_status")
    @Schema(description = "阅读状态：0-未读，1-已读")
    private Integer readStatus;

    /**
     * 阅读时间
     */
    @TableField("read_time")
    @Schema(description = "阅读时间")
    private LocalDateTime readTime;

    /**
     * 关联实体类型
     */
    @TableField("entity_type")
    @Schema(description = "关联实体类型")
    private String entityType;

    /**
     * 关联实体 ID
     */
    @TableField("entity_id")
    @Schema(description = "关联实体 ID")
    private Integer entityId;

    /**
     * 扩展信息（JSON格式）
     */
    @TableField("extra_info")
    @Schema(description = "扩展信息（JSON格式）")
    private String extraInfo;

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
