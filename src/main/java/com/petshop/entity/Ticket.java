package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("ticket")
@Schema(description = "工单")
public class Ticket {

    @TableId(type = IdType.AUTO)
    @Schema(description = "工单ID")
    private Long id;

    @Schema(description = "工单标题")
    private String title;

    @Schema(description = "工单描述")
    private String description;

    @Schema(description = "工单类型")
    private String type;

    @Schema(description = "优先级：low-低，medium-中，high-高，urgent-紧急")
    private String priority;

    @Schema(description = "工单状态：pending-待处理，assigned-已分配，in_progress-处理中，resolved-已解决，closed-已关闭")
    private String status;

    @Schema(description = "创建人ID")
    private Long creatorId;

    @Schema(description = "创建人姓名")
    private String creatorName;

    @Schema(description = "分配人ID")
    private Long assigneeId;

    @Schema(description = "分配人姓名")
    private String assigneeName;

    @Schema(description = "商家ID")
    private Long merchantId;

    @Schema(description = "关联订单ID")
    private Long orderId;

    @Schema(description = "关联宠物ID")
    private Long petId;

    @Schema(description = "附件URL")
    private String attachmentUrl;

    @Schema(description = "解决方案")
    private String solution;

    @Schema(description = "备注")
    private String remark;

    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;

    @Schema(description = "分配时间")
    private LocalDateTime assignedAt;

    @Schema(description = "解决时间")
    private LocalDateTime resolvedAt;

    @Schema(description = "关闭时间")
    private LocalDateTime closedAt;
}
