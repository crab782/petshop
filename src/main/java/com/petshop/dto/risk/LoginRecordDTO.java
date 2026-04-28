package com.petshop.dto.risk;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 登录记录 DTO
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "登录记录信息")
public class LoginRecordDTO {

    @Schema(description = "记录 ID")
    private Long id;

    @Schema(description = "用户 ID")
    private Long userId;

    @Schema(description = "用户名称")
    private String username;

    @Schema(description = "用户类型：user-用户，merchant-商家，admin-管理员")
    private String userType;

    @Schema(description = "登录类型：password-密码登录，sms-短信登录，email-邮箱登录，oauth-第三方登录")
    private String loginType;

    @Schema(description = "登录状态：success-成功，fail-失败，locked-已锁定")
    private String loginStatus;

    @Schema(description = "失败原因：wrongPassword-密码错误，accountLocked-账户锁定，accountDisabled-账户禁用，invalidCode-验证码错误")
    private String failReason;

    @Schema(description = "登录 IP 地址")
    private String loginIp;

    @Schema(description = "登录地点")
    private String loginLocation;

    @Schema(description = "User-Agent")
    private String userAgent;

    @Schema(description = "设备类型：pc-电脑，mobile-手机，tablet-平板，unknown-未知")
    private String deviceType;

    @Schema(description = "操作系统")
    private String os;

    @Schema(description = "浏览器")
    private String browser;

    @Schema(description = "是否异地登录")
    private Boolean isAbroad;

    @Schema(description = "是否新设备")
    private Boolean isNewDevice;

    @Schema(description = "风险评分（0-100）")
    private Integer riskScore;

    @Schema(description = "风险等级：none-无风险，low-低风险，medium-中风险，high-高风险")
    private String riskLevel;

    @Schema(description = "登录时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime loginTime;

    @Schema(description = "登出时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime logoutTime;

    @Schema(description = "会话时长（秒）")
    private Long sessionDuration;

    @Schema(description = "创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createTime;

    /**
     * 登录详情嵌套类
     */
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class LoginDetail {
        @Schema(description = "会话 ID")
        private String sessionId;

        @Schema(description = "登录 Token")
        private String loginToken;

        @Schema(description = "设备指纹")
        private String deviceFingerprint;

        @Schema(description = "备注")
        private String remarks;
    }
}
