package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "结算单确认请求DTO")
public class SettlementConfirmRequest {

    @Schema(description = "确认人ID")
    private Long confirmBy;

    @Schema(description = "备注")
    private String remark;
}
