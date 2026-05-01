package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * OA 审批记录 DTO
 */
@Data
public class OaApprovalRecordDTO {
    private Integer id;
    private Integer approvalId;
    private Integer nodeId;
    private Long operatorId;
    private String comment;
    private Integer approverId;
    private String approverName;
    private String action;
    private String opinion;
    private String status;
    private LocalDateTime approvedAt;
    private String ipAddress;
    private LocalDateTime createdAt;
}
