package com.petshop.dto.audit;

import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 登录日志 DTO
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
public class AuditLoginLogDTO implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;

    private Integer userId;

    private String username;

    private String userType;

    private LocalDateTime loginTime;

    private String loginIp;

    private String loginLocation;

    private String loginResult;

    private String failureReason;

    private String deviceType;

    private String deviceInfo;

    private String browserInfo;

    private String osInfo;

    private String sessionId;

    private Boolean isAbnormal;

    private String abnormalType;

    private Boolean isFirstLogin;

    private LocalDateTime createdAt;
}
