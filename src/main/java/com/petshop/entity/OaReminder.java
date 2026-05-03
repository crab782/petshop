package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.ReminderType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 提醒实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_reminder")
@Schema(description = "提醒")
public class OaReminder {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 提醒类型
     */
    @Schema(description = "提醒类型")
    private ReminderType type;

    /**
     * 提醒类型字符串
     */
    @Schema(description = "提醒类型字符串")
    private String reminderType;

    /**
     * 用户ID
     */
    @Schema(description = "用户ID")
    private Integer userId;

    /**
     * 关联 ID（审批 ID、会议 ID、任务 ID、公文 ID 等）
     */
    @Schema(description = "关联 ID")
    private Integer relatedId;

    /**
     * 关联类型（APPROVAL, MEETING, TASK, DOCUMENT）
     */
    @Schema(description = "关联类型")
    private String relatedType;

    /**
     * 提醒标题
     */
    @Schema(description = "提醒标题")
    private String title;

    /**
     * 提醒内容
     */
    @Schema(description = "提醒内容")
    private String content;

    /**
     * 接收人 ID（商家用户 ID）
     */
    @Schema(description = "接收人 ID")
    private Integer receiverId;

    /**
     * 接收人姓名
     */
    @Schema(description = "接收人姓名")
    private String receiverName;

    /**
     * 发送人 ID
     */
    @Schema(description = "发送人 ID")
    private Integer senderId;

    /**
     * 发送人姓名
     */
    @Schema(description = "发送人姓名")
    private String senderName;

    /**
     * 提醒时间
     */
    @Schema(description = "提醒时间")
    private LocalDateTime remindAt;

    /**
     * 是否已读（0-未读，1-已读）
     */
    @Schema(description = "是否已读")
    private Boolean isRead;

    /**
     * 已读时间
     */
    @Schema(description = "已读时间")
    private LocalDateTime readAt;

    /**
     * 是否已处理（0-未处理，1-已处理）
     */
    @Schema(description = "是否已处理")
    private Boolean isProcessed;

    /**
     * 处理时间
     */
    @Schema(description = "处理时间")
    private LocalDateTime processedAt;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
