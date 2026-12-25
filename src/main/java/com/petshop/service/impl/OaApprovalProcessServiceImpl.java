package com.petshop.service.impl;

import com.petshop.service.OaApprovalProcessService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.oa.ApprovalProcessDTO;
import com.petshop.dto.oa.ApprovalProcessRequest;
import com.petshop.entity.OaApprovalProcess;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaApprovalProcessServiceImpl extends ServiceImpl<BaseMapper<OaApprovalProcess>, OaApprovalProcess> implements OaApprovalProcessService {

    public OaApprovalProcessServiceImpl() { super(); }

    @Override
    public Integer createProcess(ApprovalProcessRequest request, Integer userId) {
        return 0;
    }

    @Override
    public boolean updateProcess(Integer id, ApprovalProcessRequest request, Integer userId) {
        return false;
    }

    @Override
    public boolean deleteProcess(Integer id) {
        return false;
    }

    @Override
    public ApprovalProcessDTO getProcessById(Integer id) {
        return null;
    }

    @Override
    public List<ApprovalProcessDTO> getProcessesByType(String type) {
        return List.of();
    }

    @Override
    public List<ApprovalProcessDTO> getAllActiveProcesses() {
        return List.of();
    }

    @Override
    public List<ApprovalProcessDTO> getAllProcesses() {
        return List.of();
    }

    @Override
    public boolean updateProcessStatus(Integer id, Boolean isActive) {
        return false;
    }

    @Override
    public boolean updateProcessSort(Integer id, Integer sortOrder) {
        return false;
    }

    @Override
    public OaApprovalProcess getDefaultProcessByType(String type) {
        return null;
    }

}