package com.petshop.dto.category;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class QualificationDetailDTO {

    private Integer ruleId;

    private String ruleName;

    private String ruleType;

    private Integer isMandatory;

    private Boolean isCompliant;

    private String qualificationUrl;

    private LocalDateTime submittedAt;

    private String auditStatus;

    private String rejectionReason;
}
