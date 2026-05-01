package com.petshop.dto;

import lombok.Data;

import java.time.LocalDateTime;

/**
 * OA 审批节点 DTO
 */
@Data
public class OaApprovalNodeDTO {
    private Integer id;
    private Integer approvalId;
    private String nodeName;
    private Integer nodeOrder;
    private String nodeType;
    private Long nodeApprover;
    private String nodeStatus;
    private Integer approverId;
    private String approverName;
    private String approverRole;
    private Boolean isApproved;
    private String opinion;
    private LocalDateTime approvedAt;
    private LocalDateTime approveTime;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
