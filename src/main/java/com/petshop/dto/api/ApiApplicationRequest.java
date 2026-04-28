package com.petshop.dto.api;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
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
@Schema(description = "API应用申请请求")
public class ApiApplicationRequest {

    @NotBlank(message = "应用名称不能为空")
    @Schema(description = "应用名称", required = true)
    private String name;

    @Schema(description = "应用描述")
    private String description;

    @NotBlank(message = "应用类型不能为空")
    @Pattern(regexp = "^(internal|external|partner)$", message = "应用类型只能是internal、external或partner")
    @Schema(description = "应用类型：internal-内部应用，external-外部应用，partner-合作伙伴应用", required = true)
    private String appType;

    @Schema(description = "回调URL")
    @Pattern(regexp = "^(https?://).*$", message = "回调URL必须是有效的HTTP或HTTPS URL")
    private String callbackUrl;

    @Schema(description = "应用图标URL")
    private String icon;

    @Schema(description = "应用官网")
    @Pattern(regexp = "^(https?://).*$", message = "官网必须是有效的HTTP或HTTPS URL")
    private String website;

    @NotBlank(message = "联系人不能为空")
    @Schema(description = "联系人", required = true)
    private String contactName;

    @NotBlank(message = "联系邮箱不能为空")
    @Email(message = "邮箱格式不正确")
    @Schema(description = "联系邮箱", required = true)
    private String contactEmail;

    @Schema(description = "联系电话")
    @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式不正确")
    private String contactPhone;

    @Schema(description = "所有者类型：user-用户，merchant-商家")
    private String ownerType;
}
