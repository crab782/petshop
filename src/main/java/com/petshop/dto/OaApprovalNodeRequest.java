package com.petshop.dto;

import lombok.Data;

/**
 * OA 审批节点请求 DTO
 */
@Data
public class OaApprovalNodeRequest {
    private Integer id;
    private String nodeName;
    private Integer nodeOrder;
    private String nodeType;
    private Long nodeApprover;
    private Long approverId;
    private String approverName;
    private String approverRole;
    private String nodeStatus;
    private String opinion;
}
