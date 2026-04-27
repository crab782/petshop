package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("api_application")
public class ApiApplication {

    @TableId(value = "id", type = IdType.AUTO)
    private Integer id;

    private String appId;

    private String appName;

    private String appDescription;

    private Integer userId;

    private Integer merchantId;

    private String appType;

    private String status;

    private String callbackUrl;

    private String websiteUrl;

    private String logoUrl;

    private String contactName;

    private String contactEmail;

    private String contactPhone;

    private String ipWhitelist;

    private Integer rateLimit;

    private Integer dailyLimit;

    private Long totalCalls;

    private LocalDateTime lastCallAt;

    private LocalDateTime approvedAt;

    private Integer approvedBy;

    private String rejectReason;

    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime createdAt;

    @TableField(fill = FieldFill.INSERT_UPDATE)
    private LocalDateTime updatedAt;
}
