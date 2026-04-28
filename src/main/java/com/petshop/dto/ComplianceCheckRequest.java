package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.Map;

@Data
@Schema(description = "合规检查请求")
public class ComplianceCheckRequest {

    @Schema(description = "地域代码", required = true, example = "CN")
    private String regionCode;

    @Schema(description = "合规类型", required = true, example = "data_privacy")
    private String complianceType;

    @Schema(description = "业务数据", required = true)
    private Map<String, Object> businessData;

    @Schema(description = "商家ID")
    private Long merchantId;

    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "业务类型", example = "order")
    private String businessType;

    @Schema(description = "业务ID")
    private String businessId;
}
