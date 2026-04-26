package com.petshop.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@TableName("platform_qualification_audit")
public class QualificationAudit {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private Integer merchantId;

    private String auditType;

    private String documentName;

    private String documentNumber;

    private String documentImages;

    private String issueAuthority;

    private LocalDate issueDate;

    private LocalDate validFrom;

    private LocalDate validTo;

    private String auditStatus;

    private LocalDateTime auditTime;

    private Integer auditorId;

    private String auditRemark;

    private String rejectReason;

    private Boolean reminderSent;

    private LocalDate lastReminderDate;

    private String status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
