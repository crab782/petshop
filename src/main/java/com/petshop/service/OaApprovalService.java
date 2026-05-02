package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.oa.ApprovalDTO;
import com.petshop.dto.oa.CreateApprovalRequest;
import com.petshop.entity.OaApproval;

import java.util.List;

public interface OaApprovalService extends IService<OaApproval> {
    
    Integer createApproval(CreateApprovalRequest request, Integer merchantId, Integer userId);
    
    Integer createApproval(CreateApprovalRequest request, Integer userId);
    
    boolean approve(Integer approvalId, Integer userId, String comment);
    
    boolean reject(Integer approvalId, Integer userId, String reason);
    
    boolean withdraw(Integer approvalId, Integer userId);
    
    List<ApprovalDTO> getMyApprovals(Integer merchantId, Integer userId, String status);
    
    List<ApprovalDTO> getPendingApprovals(Integer merchantId, Integer userId);
    
    ApprovalDTO getApprovalDetail(Integer approvalId, Integer userId);
    
    int getPendingCount(Integer merchantId, Integer userId);
    
    void generateReminders();

    List<ApprovalDTO> getApprovals(String status, String type, Integer startTime, Integer endTime);
}
