package com.petshop.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 资质审核请求 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "资质审核请求")
public class QualificationAuditRequest {
    @Schema(description = "资质 ID")
    @NotNull(message = "资质 ID 不能为空")
    private Long qualificationId;

    @Schema(description = "审核结果：approved-通过，rejected-拒绝")
    @NotBlank(message = "审核结果不能为空")
    private String auditResult;

    @Schema(description = "拒绝原因")
    private String rejectReason;

    @Schema(description = "审核人 ID")
    @NotNull(message = "审核人 ID 不能为空")
    private Long auditorId;

    @Schema(description = "备注")
    private String remark;
}
