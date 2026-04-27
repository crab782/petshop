package com.petshop.finance.dto;

import lombok.Data;
import lombok.experimental.Accessors;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Accessors(chain = true)
public class ClaimSyncRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    private String claimNumber;

    private String policyNumber;

    private Integer userId;

    private Integer petId;

    private String claimType;

    private String claimReason;

    private BigDecimal claimAmount;

    private LocalDateTime incidentTime;

    private String incidentDescription;

    private String hospitalName;

    private String doctorName;

    private List<String> attachmentUrls;

    private String bankAccount;

    private String bankName;

    private String accountHolder;
}
