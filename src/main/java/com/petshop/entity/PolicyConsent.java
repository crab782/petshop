package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("policy_consent")
public class PolicyConsent {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private Integer userId;

    private Integer policyId;

    private Boolean agreed;

    private LocalDateTime consentTime;

    private String ipAddress;

    private String userAgent;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
