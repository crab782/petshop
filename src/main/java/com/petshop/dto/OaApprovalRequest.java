package com.petshop.dto;

import lombok.Data;

import java.util.List;

/**
 * OA 审批请求 DTO
 */
@Data
public class OaApprovalRequest {
    private Long id;
    private String approvalType;
    private String title;
    private String content;
    private Long applicantId;
    private Long approverId;
    private String status;
    private List<OaApprovalNodeRequest> nodes;
}
