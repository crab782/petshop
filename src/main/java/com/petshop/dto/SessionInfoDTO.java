package com.petshop.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "会话信息DTO")
public class SessionInfoDTO {

    @Schema(description = "会话ID")
    private String sessionId;

    @Schema(description = "用户ID")
    private Long userId;

    @Schema(description = "用户名")
    private String username;

    @Schema(description = "用户类型")
    private String userType;

    @Schema(description = "IP地址")
    private String ipAddress;

    @Schema(description = "设备信息")
    private String deviceInfo;

    @Schema(description = "浏览器信息")
    private String browserInfo;

    @Schema(description = "登录时间")
    private LocalDateTime loginTime;

    @Schema(description = "最后活动时间")
    private LocalDateTime lastActivityTime;

    @Schema(description = "会话状态")
    private String status;

    @Schema(description = "会话过期时间")
    private LocalDateTime expireTime;

    @Schema(description = "设备类型")
    private String deviceType;

    @Schema(description = "开始时间")
    private LocalDateTime startTime;

    @Schema(description = "结束时间")
    private LocalDateTime endTime;

    @Schema(description = "会话时长（毫秒）")
    private long duration;
}
