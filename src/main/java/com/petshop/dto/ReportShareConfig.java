package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReportShareConfig {

    private String shareType;

    private String targetUsers;

    private String targetRoles;

    private Boolean allowDownload;

    private Boolean allowEdit;

    private LocalDateTime expireTime;

    private String password;

    private String email;

    private String message;
}
