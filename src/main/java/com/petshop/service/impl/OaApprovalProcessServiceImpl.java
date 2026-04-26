package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.oa.ApprovalProcessDTO;
import com.petshop.dto.oa.ApprovalProcessRequest;
import com.petshop.entity.OaApprovalProcess;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaApprovalProcessMapper;
import com.petshop.service.OaApprovalProcessService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 审批流程定义服务实现类
 */
@Service
public class OaApprovalProcessServiceImpl extends ServiceImpl<OaApprovalProcessMapper, OaApprovalProcess> 
        implements OaApprovalProcessService {

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createProcess(ApprovalProcessRequest request, Integer userId) {
        // 验证流程名称
        if (request.getName() == null || request.getName().trim().isEmpty()) {
            throw new BusinessException("流程名称不能为空");
        }
        
        // 验证流程类型
        if (request.getType() == null || request.getType().trim().isEmpty()) {
            throw new BusinessException("流程类型不能为空");
        }
        
        // 检查流程名称是否已存在
        OaApprovalProcess existing = getOne(new LambdaQueryWrapper<OaApprovalProcess>()
            .eq(OaApprovalProcess::getName, request.getName()));
        if (existing != null) {
            throw new BusinessException("流程名称已存在");
        }
        
        // 创建流程定义
        OaApprovalProcess process = new OaApprovalProcess();
        BeanUtils.copyProperties(request, process);
        process.setCreatorId(userId);
        process.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        process.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0);
        process.setCreatedAt(LocalDateTime.now());
        process.setUpdatedAt(LocalDateTime.now());
        
        save(process);
        
        return process.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateProcess(Integer id, ApprovalProcessRequest request, Integer userId) {
        // 查询流程定义
        OaApprovalProcess process = getById(id);
        if (process == null) {
            throw new BusinessException("流程定义不存在");
        }
        
        // 如果更新名称，检查名称是否已被其他流程使用
        if (request.getName() != null && !request.getName().equals(process.getName())) {
            OaApprovalProcess existing = getOne(new LambdaQueryWrapper<OaApprovalProcess>()
                .eq(OaApprovalProcess::getName, request.getName())
                .ne(OaApprovalProcess::getId, id));
            if (existing != null) {
                throw new BusinessException("流程名称已存在");
            }
        }
        
        // 更新流程定义
        BeanUtils.copyProperties(request, process, "id", "creatorId", "createdAt");
        process.setUpdatedAt(LocalDateTime.now());
        
        updateById(process);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteProcess(Integer id) {
        // 查询流程定义
        OaApprovalProcess process = getById(id);
        if (process == null) {
            throw new BusinessException("流程定义不存在");
        }
        
        // 检查是否有正在运行的审批实例使用该流程
        // 这里可以添加检查逻辑，如果有正在运行的实例则不允许删除
        
        removeById(id);
        
        return true;
    }

    @Override
    public ApprovalProcessDTO getProcessById(Integer id) {
        OaApprovalProcess process = getById(id);
        if (process == null) {
            throw new BusinessException("流程定义不存在");
        }
        
        return convertToDTO(process);
    }

    @Override
    public List<ApprovalProcessDTO> getProcessesByType(String type) {
        List<OaApprovalProcess> processes = baseMapper.findByType(type);
        List<ApprovalProcessDTO> result = new ArrayList<>();
        
        for (OaApprovalProcess process : processes) {
            result.add(convertToDTO(process));
        }
        
        return result;
    }

    @Override
    public List<ApprovalProcessDTO> getAllActiveProcesses() {
        List<OaApprovalProcess> processes = baseMapper.findAllActive();
        List<ApprovalProcessDTO> result = new ArrayList<>();
        
        for (OaApprovalProcess process : processes) {
            result.add(convertToDTO(process));
        }
        
        return result;
    }

    @Override
    public List<ApprovalProcessDTO> getAllProcesses() {
        List<OaApprovalProcess> processes = list(new LambdaQueryWrapper<OaApprovalProcess>()
            .orderByDesc(OaApprovalProcess::getCreatedAt));
        List<ApprovalProcessDTO> result = new ArrayList<>();
        
        for (OaApprovalProcess process : processes) {
            result.add(convertToDTO(process));
        }
        
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateProcessStatus(Integer id, Boolean isActive) {
        OaApprovalProcess process = getById(id);
        if (process == null) {
            throw new BusinessException("流程定义不存在");
        }
        
        process.setIsActive(isActive);
        process.setUpdatedAt(LocalDateTime.now());
        
        updateById(process);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateProcessSort(Integer id, Integer sortOrder) {
        OaApprovalProcess process = getById(id);
        if (process == null) {
            throw new BusinessException("流程定义不存在");
        }
        
        process.setSortOrder(sortOrder);
        process.setUpdatedAt(LocalDateTime.now());
        
        updateById(process);
        
        return true;
    }

    @Override
    public OaApprovalProcess getDefaultProcessByType(String type) {
        if (type == null || type.trim().isEmpty()) {
            throw new BusinessException("审批类型不能为空");
        }
        
        List<OaApprovalProcess> processes = baseMapper.findByType(type);
        if (processes == null || processes.isEmpty()) {
            return null;
        }
        
        // 返回排序最靠前的启用流程
        return processes.stream()
            .filter(OaApprovalProcess::getIsActive)
            .findFirst()
            .orElse(null);
    }

    /**
     * 将实体转换为 DTO
     *
     * @param process 审批流程定义实体
     * @return 审批流程定义 DTO
     */
    private ApprovalProcessDTO convertToDTO(OaApprovalProcess process) {
        ApprovalProcessDTO dto = new ApprovalProcessDTO();
        BeanUtils.copyProperties(process, dto);
        return dto;
    }
}
