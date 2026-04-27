package com.petshop.entity.market;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("provider_audit")
public class ProviderAudit {

    @TableId(value = "id", type = IdType.AUTO)
    private Long id;

    @TableField("provider_id")
    private Long providerId;

    @TableField("audit_type")
    private String auditType;

    @TableField("status")
    private String status;

    @TableField("auditor_id")
    private Long auditorId;

    @TableField("auditor_name")
    private String auditorName;

    @TableField("audit_time")
    private LocalDateTime auditTime;

    @TableField("audit_result")
    private String auditResult;

    @TableField("reject_reason")
    private String rejectReason;

    @TableField("qualification_url")
    private String qualificationUrl;

    @TableField("business_license")
    private String businessLicense;

    @TableField("legal_person")
    private String legalPerson;

    @TableField("id_card")
    private String idCard;

    @TableField("bank_account")
    private String bankAccount;

    @TableField("bank_name")
    private String bankName;

    @TableField("created_at")
    private LocalDateTime createdAt;

    @TableField("updated_at")
    private LocalDateTime updatedAt;
}
