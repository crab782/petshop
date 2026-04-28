package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "API应用审核请求")
public class ApiApplicationAuditRequest {

    @NotBlank(message = "审核状态不能为空")
    @Pattern(regexp = "^(approved|rejected)$", message = "审核状态只能是approved或rejected")
    @Schema(description = "审核状态：approved-通过，rejected-拒绝", required = true)
    private String status;

    @Schema(description = "审核意见")
    private String auditRemark;
}
