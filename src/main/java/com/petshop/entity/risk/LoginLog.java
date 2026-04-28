package com.petshop.entity.risk;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.time.LocalDateTime;

@Data
@EqualsAndHashCode(callSuper = false)
@Accessors(chain = true)
@TableName("risk_login_log")
public class LoginLog implements Serializable {

    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("user_id")
    private Long userId;

    @TableField("username")
    private String username;

    @TableField("login_ip")
    private String loginIp;

    @TableField("login_location")
    private String loginLocation;

    @TableField("login_device")
    private String loginDevice;

    @TableField("login_status")
    private String loginStatus;

    @TableField("fail_reason")
    private String failReason;

    @TableField(value = "login_time", fill = FieldFill.INSERT)
    private LocalDateTime loginTime;

    @TableField(value = "created_at", fill = FieldFill.INSERT)
    private LocalDateTime createdAt;
}
