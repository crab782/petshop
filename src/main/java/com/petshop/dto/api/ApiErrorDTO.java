package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * API 错误响应 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "API 错误响应 DTO")
public class ApiErrorDTO {

    @Schema(description = "错误码")
    private Integer code;

    @Schema(description = "错误消息")
    private String message;

    @Schema(description = "错误详情")
    private String detail;

    @Schema(description = "请求 ID")
    private String requestId;

    @Schema(description = "时间戳")
    private Long timestamp;
}
