package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "会话分配请求DTO")
public class SessionAssignRequest {

    @NotNull(message = "会话ID不能为空")
    @Schema(description = "会话ID", required = true)
    private Long sessionId;

    @NotNull(message = "客服ID不能为空")
    @Schema(description = "客服ID", required = true)
    private Long agentId;

    @Schema(description = "客服姓名")
    private String agentName;

    @Schema(description = "分配原因")
    private String assignReason;

    @Schema(description = "优先级：low-低，medium-中，high-高，urgent-紧急")
    private String priority;

    @Schema(description = "备注")
    private String remark;
}
