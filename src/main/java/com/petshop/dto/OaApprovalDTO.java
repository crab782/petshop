package com.petshop.dto;

import lombok.Data;
import java.time.LocalDateTime;

/**
 * OA 审批 DTO
 */
@Data
public class OaApprovalDTO {
    private Long id;
    private String approvalType;
    private String title;
    private String content;
    private Long applicantId;
    private String applicantName;
    private Long approverId;
    private String approverName;
    private String status;
    private String remark;
    private LocalDateTime applyTime;
    private LocalDateTime approveTime;
}
