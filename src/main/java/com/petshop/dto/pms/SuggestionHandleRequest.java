package com.petshop.dto.pms;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 建议处理请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "建议处理请求")
public class SuggestionHandleRequest {
    @Schema(description = "建议 ID")
    @NotNull(message = "建议 ID 不能为空")
    private Long suggestionId;

    @Schema(description = "处理类型")
    @NotBlank(message = "处理类型不能为空")
    private String handleType;

    @Schema(description = "处理结果：accepted-已采纳，rejected-已拒绝，pending-待处理")
    @NotBlank(message = "处理结果不能为空")
    private String handleResult;

    @Schema(description = "处理说明")
    private String handleDescription;

    @Schema(description = "处理原因")
    private String reason;

    @Schema(description = "处理人 ID")
    @NotNull(message = "处理人 ID 不能为空")
    private Long handlerId;
}
