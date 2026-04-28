package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
@Schema(description = "客服登录请求DTO")
public class AgentLoginRequest {

    @NotBlank(message = "客服账号不能为空")
    @Schema(description = "客服账号", required = true)
    private String agentNo;

    @NotBlank(message = "密码不能为空")
    @Schema(description = "密码", required = true)
    private String password;

    @Schema(description = "登录设备类型：pc-电脑，mobile-手机，pad-平板")
    private String deviceType;

    @Schema(description = "设备ID")
    private String deviceId;

    @Schema(description = "IP地址")
    private String ipAddress;

    @Schema(description = "登录位置")
    private String location;
}
