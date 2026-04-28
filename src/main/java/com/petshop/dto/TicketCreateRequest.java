package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
@Schema(description = "工单创建请求DTO")
public class TicketCreateRequest {

    @NotBlank(message = "工单标题不能为空")
    @Size(max = 200, message = "工单标题长度不能超过200个字符")
    @Schema(description = "工单标题", required = true)
    private String title;

    @Size(max = 2000, message = "工单描述长度不能超过2000个字符")
    @Schema(description = "工单描述")
    private String description;

    @Schema(description = "工单类型")
    private String type;

    @Schema(description = "优先级：low-低，medium-中，high-高，urgent-紧急")
    private String priority;

    @Schema(description = "分配人ID")
    private Long assigneeId;

    @Schema(description = "分配人姓名")
    private String assigneeName;

    @Schema(description = "关联订单ID")
    private Long orderId;

    @Schema(description = "关联宠物ID")
    private Long petId;

    @Schema(description = "附件URL")
    private String attachmentUrl;

    @Schema(description = "备注")
    private String remark;
}
