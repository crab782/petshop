package com.petshop.dto.oa;

import com.petshop.enums.ReminderType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 提醒 DTO
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "提醒 DTO")
public class ReminderDTO {

    @Schema(description = "主键 ID")
    private Integer id;

    @Schema(description = "提醒类型")
    private ReminderType type;

    @Schema(description = "关联 ID")
    private Integer relatedId;

    @Schema(description = "关联类型")
    private String relatedType;

    @Schema(description = "提醒标题")
    private String title;

    @Schema(description = "提醒内容")
    private String content;

    @Schema(description = "接收人 ID")
    private Integer receiverId;

    @Schema(description = "接收人姓名")
    private String receiverName;

    @Schema(description = "发送人 ID")
    private Integer senderId;

    @Schema(description = "发送人姓名")
    private String senderName;

    @Schema(description = "提醒时间")
    private LocalDateTime remindAt;

    @Schema(description = "是否已读")
    private Boolean isRead;

    @Schema(description = "已读时间")
    private LocalDateTime readAt;

    @Schema(description = "是否已处理")
    private Boolean isProcessed;

    @Schema(description = "处理时间")
    private LocalDateTime processedAt;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;
}
