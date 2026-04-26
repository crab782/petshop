package com.petshop.entity.audit;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 登录日志实体类
 */
@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("audit_login_log")
public class AuditLoginLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Integer userId;

    @TableField("username")
    private String username;

    @TableField("user_type")
    private String userType;

    @TableField("login_time")
    private LocalDateTime loginTime;

    @TableField("login_ip")
    private String loginIp;

    @TableField("login_location")
    private String loginLocation;

    @TableField("login_result")
    private String loginResult;

    @TableField("failure_reason")
    private String failureReason;

    @TableField("device_type")
    private String deviceType;

    @TableField("device_info")
    private String deviceInfo;

    @TableField("browser_info")
    private String browserInfo;

    @TableField("os_info")
    private String osInfo;

    @TableField("session_id")
    private String sessionId;

    @TableField("is_abnormal")
    private Boolean isAbnormal;

    @TableField("abnormal_type")
    private String abnormalType;

    @TableField("is_first_login")
    private Boolean isFirstLogin;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
