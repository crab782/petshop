package com.petshop.dto;

import lombok.Data;

@Data
public class QualificationAuditRequest {

    private Integer merchantId;

    private String auditType;

    private String qualificationName;

    private String qualificationNumber;

    private String qualificationImage;

    private String issuingAuthority;

    private String validFrom;

    private String validTo;
}
