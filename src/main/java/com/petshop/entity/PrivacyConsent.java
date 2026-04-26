package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("privacy_consent")
public class PrivacyConsent {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private Integer userId;

    private String consentType;

    private Boolean agreed;

    private String consentContent;

    private String ipAddress;

    private String userAgent;

    private LocalDateTime consentTime;

    private LocalDateTime withdrawTime;

    private String withdrawReason;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
