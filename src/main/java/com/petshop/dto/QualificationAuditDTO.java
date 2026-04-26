package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class QualificationAuditDTO {

    private Integer id;

    private Integer merchantId;

    private String auditType;

    private String qualificationName;

    private String qualificationNumber;

    private String qualificationImage;

    private String issuingAuthority;

    private LocalDateTime validFrom;

    private LocalDateTime validTo;

    private String status;

    private String auditOpinion;

    private Integer auditorId;

    private LocalDateTime auditedAt;

    private LocalDateTime reminderSentAt;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private String merchantName;

    private String contactPerson;

    private String auditorName;
}
