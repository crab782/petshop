package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class RiskAuditLogDTO {
    private Integer id;
    private String contentType;
    private Integer contentId;
    private String action;
    private Integer operatorId;
    private String operatorType;
    private String reason;
    private String details;
    private LocalDateTime createdAt;
}
