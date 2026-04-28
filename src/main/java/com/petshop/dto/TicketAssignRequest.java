package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "工单分配请求DTO")
public class TicketAssignRequest {

    @NotNull(message = "分配人ID不能为空")
    @Schema(description = "分配人ID", required = true)
    private Long assigneeId;

    @Schema(description = "分配人姓名")
    private String assigneeName;

    @Schema(description = "备注")
    private String remark;
}
