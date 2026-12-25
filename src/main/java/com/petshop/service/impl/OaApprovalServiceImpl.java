package com.petshop.service.impl;

import com.petshop.service.OaApprovalService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.oa.ApprovalDTO;
import com.petshop.dto.oa.CreateApprovalRequest;
import com.petshop.entity.OaApproval;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaApprovalServiceImpl extends ServiceImpl<BaseMapper<OaApproval>, OaApproval> implements OaApprovalService {

    public OaApprovalServiceImpl() { super(); }

    @Override
    public Integer createApproval(CreateApprovalRequest request, Integer merchantId, Integer userId) {
        return 0;
    }

    @Override
    public Integer createApproval(CreateApprovalRequest request, Integer userId) {
        return 0;
    }

    @Override
    public boolean approve(Integer approvalId, Integer userId, String comment) {
        return false;
    }

    @Override
    public boolean reject(Integer approvalId, Integer userId, String reason) {
        return false;
    }

    @Override
    public boolean withdraw(Integer approvalId, Integer userId) {
        return false;
    }

    @Override
    public List<ApprovalDTO> getMyApprovals(Integer merchantId, Integer userId, String status) {
        return List.of();
    }

    @Override
    public List<ApprovalDTO> getPendingApprovals(Integer merchantId, Integer userId) {
        return List.of();
    }

    @Override
    public ApprovalDTO getApprovalDetail(Integer approvalId, Integer userId) {
        return null;
    }

    @Override
    public int getPendingCount(Integer merchantId, Integer userId) {
        return 0;
    }

    @Override
    public void generateReminders() {
        // TODO
    }

    @Override
    public List<ApprovalDTO> getApprovals(String status, String type, Integer startTime, Integer endTime) {
        return List.of();
    }

}