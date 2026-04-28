package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
@Schema(description = "结算单生成请求DTO")
public class SettlementGenerateRequest {

    @NotNull(message = "商家ID不能为空")
    @Schema(description = "商家ID", required = true)
    private Long merchantId;

    @NotBlank(message = "结算周期不能为空")
    @Pattern(regexp = "^\\d{4}-(0[1-9]|1[0-2])$", message = "结算周期格式必须为YYYY-MM")
    @Schema(description = "结算周期，格式：YYYY-MM，如2024-01", required = true, example = "2024-01")
    private String period;
}
