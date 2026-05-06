package com.petshop.service.impl;

import com.petshop.entity.OaApprovalProcess;
import com.petshop.service.impl.OaApprovalProcessServiceImpl;


import com.petshop.dto.oa.ApprovalProcessDTO;
import com.petshop.dto.oa.ApprovalProcessRequest;
import com.petshop.service.OaApprovalProcessService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class OaApprovalProcessServiceImpl implements OaApprovalProcessService {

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
