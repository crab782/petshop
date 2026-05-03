package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.oa.ApprovalInstanceDTO;
import com.petshop.entity.OaApproval;
import com.petshop.entity.OaApprovalInstance;
import com.petshop.entity.OaApprovalProcess;
import com.petshop.entity.OaApprovalRecord;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaApprovalInstanceMapper;
import com.petshop.mapper.OaApprovalMapper;
import com.petshop.mapper.OaApprovalRecordMapper;
import com.petshop.service.OaApprovalInstanceService;
import com.petshop.enums.ApprovalStatus;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 审批流程实例服务实现类
 */
@Service
public class OaApprovalInstanceServiceImpl extends ServiceImpl<OaApprovalInstanceMapper, OaApprovalInstance>
        implements OaApprovalInstanceService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    
    private final OaApprovalMapper approvalMapper;
    private final OaApprovalRecordMapper approvalRecordMapper;
    private final com.petshop.mapper.OaApprovalProcessMapper approvalProcessMapper;

    public OaApprovalInstanceServiceImpl(OaApprovalMapper approvalMapper,
                                          OaApprovalRecordMapper approvalRecordMapper,
                                          com.petshop.mapper.OaApprovalProcessMapper approvalProcessMapper) {
        this.approvalMapper = approvalMapper;
        this.approvalRecordMapper = approvalRecordMapper;
        this.approvalProcessMapper = approvalProcessMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Integer createInstance(Integer approvalId, OaApprovalProcess process,
                                   Integer applicantId, String applicantName) {
        if (process == null || process.getNodeConfig() == null) {
            throw new BusinessException("流程配置不存在");
        }
        
        try {
            // 解析流程节点配置
            JsonNode nodeConfig = objectMapper.readTree(process.getNodeConfig());
            if (!nodeConfig.isArray()) {
                throw new BusinessException("流程节点配置格式错误");
            }
            
            // 创建审批实例
            OaApprovalInstance instance = new OaApprovalInstance();
            instance.setApprovalId(approvalId);
            instance.setProcessId(process.getId());
            instance.setNodeOrder(1);
            instance.setNodeStatus("pending");
            instance.setCreatedAt(LocalDateTime.now());
            instance.setUpdatedAt(LocalDateTime.now());
            
            // 设置第一个节点的信息
            if (nodeConfig.size() > 0) {
                JsonNode firstNode = nodeConfig.get(0);
                instance.setNodeName(firstNode.has("nodeName") ? firstNode.get("nodeName").asText() : "审批节点");
                instance.setNodeApprover(getNodeApprover(firstNode, applicantId));
                instance.setNodeApproverName(applicantName);
            }
            
            save(instance);
            
            // 创建审批记录
            OaApprovalRecord record = new OaApprovalRecord();
            record.setApprovalId(approvalId);
            record.setAction("create");
            record.setOperatorId(applicantId);
            record.setComment("创建审批");
            record.setCreatedAt(LocalDateTime.now());
            approvalRecordMapper.insert(record);
            
            return instance.getId();
            
        } catch (IOException e) {
            throw new BusinessException("解析流程配置失败：" + e.getMessage());
        }
    }

    @Override
    public List<ApprovalInstanceDTO> getInstancesByApprovalId(Integer approvalId) {
        List<OaApprovalInstance> instances = baseMapper.findByApprovalId(approvalId);
        List<ApprovalInstanceDTO> result = new ArrayList<>();
        
        for (OaApprovalInstance instance : instances) {
            result.add(convertToDTO(instance));
        }
        
        return result;
    }

    @Override
    public List<ApprovalInstanceDTO> getPendingInstancesForUser(Integer userId) {
        List<OaApprovalInstance> instances = baseMapper.findPendingForUser(userId);
        List<ApprovalInstanceDTO> result = new ArrayList<>();
        
        for (OaApprovalInstance instance : instances) {
            // 获取审批单信息
            OaApproval approval = approvalMapper.selectById(instance.getApprovalId());
            ApprovalInstanceDTO dto = convertToDTO(instance);
            if (approval != null) {
                dto.setApprovalTitle(approval.getTitle());
                dto.setApprovalType(approval.getType());
            }
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public List<ApprovalInstanceDTO> getMyInstances(Integer userId) {
        List<OaApprovalInstance> instances = baseMapper.findByApprover(userId);
        List<ApprovalInstanceDTO> result = new ArrayList<>();
        
        for (OaApprovalInstance instance : instances) {
            OaApproval approval = approvalMapper.selectById(instance.getApprovalId());
            ApprovalInstanceDTO dto = convertToDTO(instance);
            if (approval != null) {
                dto.setApprovalTitle(approval.getTitle());
                dto.setApprovalType(approval.getType());
            }
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public List<ApprovalInstanceDTO> getMyCreatedInstances(Integer userId) {
        // 查询我创建的所有审批
        List<OaApproval> approvals = approvalMapper.selectList(
            new LambdaQueryWrapper<OaApproval>()
                .eq(OaApproval::getCreatorId, userId)
                .orderByDesc(OaApproval::getCreatedAt)
        );
        
        List<ApprovalInstanceDTO> result = new ArrayList<>();
        for (OaApproval approval : approvals) {
            // 获取该审批的所有实例
            List<OaApprovalInstance> instances = baseMapper.findByApprovalId(approval.getId());
            for (OaApprovalInstance instance : instances) {
                ApprovalInstanceDTO dto = convertToDTO(instance);
                dto.setApprovalTitle(approval.getTitle());
                dto.setApprovalType(approval.getType());
                result.add(dto);
            }
        }
        
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean approve(Integer instanceId, Integer userId, String opinion) {
        OaApprovalInstance instance = getById(instanceId);
        if (instance == null) {
            throw new BusinessException("审批实例不存在");
        }
        
        // 检查是否是当前审批人
        if (!userId.equals(instance.getNodeApprover())) {
            throw new BusinessException("您不是当前节点的审批人");
        }
        
        // 检查节点状态
        if (!"pending".equals(instance.getNodeStatus())) {
            throw new BusinessException("当前节点已审批");
        }
        
        // 更新实例状态
        instance.setNodeStatus("approved");
        instance.setApprovalOpinion(opinion);
        instance.setApprovedAt(LocalDateTime.now());
        instance.setUpdatedAt(LocalDateTime.now());
        updateById(instance);
        
        // 创建审批记录
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(instance.getApprovalId());
        record.setAction("approve");
        record.setOperatorId(userId);
        record.setComment(opinion != null ? opinion : "同意");
        record.setCreatedAt(LocalDateTime.now());
        approvalRecordMapper.insert(record);
        
        // 检查是否有下一个节点
        OaApprovalProcess process = getProcessByInstanceId(instanceId);
        if (process != null && process.getNodeConfig() != null) {
            try {
                JsonNode nodeConfig = objectMapper.readTree(process.getNodeConfig());
                int nextNodeOrder = instance.getNodeOrder() + 1;
                
                if (nextNodeOrder <= nodeConfig.size()) {
                    // 创建下一个节点实例
                    JsonNode nextNode = nodeConfig.get(nextNodeOrder - 1);
                    OaApprovalInstance nextInstance = new OaApprovalInstance();
                    nextInstance.setApprovalId(instance.getApprovalId());
                    nextInstance.setProcessId(instance.getProcessId());
                    nextInstance.setNodeName(nextNode.has("nodeName") ? nextNode.get("nodeName").asText() : "审批节点");
                    nextInstance.setNodeOrder(nextNodeOrder);
                    nextInstance.setNodeApprover(getNodeApprover(nextNode, null));
                    nextInstance.setNodeStatus("pending");
                    nextInstance.setCreatedAt(LocalDateTime.now());
                    nextInstance.setUpdatedAt(LocalDateTime.now());
                    save(nextInstance);
                } else {
                    // 所有节点已审批完成
                    OaApproval approval = approvalMapper.selectById(instance.getApprovalId());
                    if (approval != null) {
                        approval.setStatus(ApprovalStatus.APPROVED);
                        approval.setEndTime(LocalDateTime.now());
                        approvalMapper.updateById(approval);
                    }
                }
            } catch (IOException e) {
                throw new BusinessException("解析流程配置失败：" + e.getMessage());
            }
        }
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean reject(Integer instanceId, Integer userId, String reason) {
        OaApprovalInstance instance = getById(instanceId);
        if (instance == null) {
            throw new BusinessException("审批实例不存在");
        }
        
        // 检查是否是当前审批人
        if (!userId.equals(instance.getNodeApprover())) {
            throw new BusinessException("您不是当前节点的审批人");
        }
        
        // 检查节点状态
        if (!"pending".equals(instance.getNodeStatus())) {
            throw new BusinessException("当前节点已审批");
        }
        
        // 更新实例状态
        instance.setNodeStatus("rejected");
        instance.setApprovalOpinion(reason);
        instance.setApprovedAt(LocalDateTime.now());
        instance.setUpdatedAt(LocalDateTime.now());
        updateById(instance);
        
        // 创建审批记录
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(instance.getApprovalId());
        record.setAction("reject");
        record.setOperatorId(userId);
        record.setComment(reason != null ? reason : "拒绝");
        record.setCreatedAt(LocalDateTime.now());
        approvalRecordMapper.insert(record);
        
        // 更新审批单状态
        OaApproval approval = approvalMapper.selectById(instance.getApprovalId());
        if (approval != null) {
            approval.setStatus(ApprovalStatus.REJECTED);
            approval.setEndTime(LocalDateTime.now());
            approvalMapper.updateById(approval);
        }
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean transfer(Integer instanceId, Integer userId, Integer newApproverId, String reason) {
        OaApprovalInstance instance = getById(instanceId);
        if (instance == null) {
            throw new BusinessException("审批实例不存在");
        }
        
        // 检查是否是当前审批人
        if (!userId.equals(instance.getNodeApprover())) {
            throw new BusinessException("您不是当前节点的审批人");
        }
        
        // 检查新审批人是否存在（可以在这里添加用户存在性检查）
        if (newApproverId == null) {
            throw new BusinessException("新审批人不能为空");
        }
        
        // 更新审批人
        instance.setNodeApprover(newApproverId);
        instance.setUpdatedAt(LocalDateTime.now());
        updateById(instance);
        
        // 创建审批记录
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(instance.getApprovalId());
        record.setAction("transfer");
        record.setOperatorId(userId);
        record.setComment("转交给用户：" + newApproverId + (reason != null ? "，原因：" + reason : ""));
        record.setCreatedAt(LocalDateTime.now());
        approvalRecordMapper.insert(record);
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean withdraw(Integer instanceId, Integer userId) {
        OaApprovalInstance instance = getById(instanceId);
        if (instance == null) {
            throw new BusinessException("审批实例不存在");
        }
        
        // 获取审批单信息
        OaApproval approval = approvalMapper.selectById(instance.getApprovalId());
        if (approval == null) {
            throw new BusinessException("审批单不存在");
        }
        
        // 检查是否是发起人
        if (!userId.equals(approval.getCreatorId())) {
            throw new BusinessException("只有发起人可以撤回审批");
        }
        
        // 检查是否已审批
        if (!"pending".equals(instance.getNodeStatus())) {
            throw new BusinessException("当前节点已审批，无法撤回");
        }
        
        // 更新实例状态
        instance.setNodeStatus("withdrawn");
        instance.setUpdatedAt(LocalDateTime.now());
        updateById(instance);
        
        // 创建审批记录
        OaApprovalRecord record = new OaApprovalRecord();
        record.setApprovalId(instance.getApprovalId());
        record.setAction("withdraw");
        record.setOperatorId(userId);
        record.setComment("撤回审批");
        record.setCreatedAt(LocalDateTime.now());
        approvalRecordMapper.insert(record);
        
        // 更新审批单状态
        approval.setStatus(ApprovalStatus.WITHDRAWN);
        approval.setEndTime(LocalDateTime.now());
        approvalMapper.updateById(approval);
        
        return true;
    }

    @Override
    public OaApprovalInstance getCurrentInstance(Integer instanceId) {
        OaApprovalInstance instance = getById(instanceId);
        if (instance == null) {
            throw new BusinessException("审批实例不存在");
        }
        return instance;
    }

    @Override
    public int getPendingCount(Integer userId) {
        return baseMapper.countPendingForUser(userId);
    }

    @Override
    public int getApprovedCount(Integer userId) {
        LambdaQueryWrapper<OaApprovalInstance> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaApprovalInstance::getNodeApprover, userId)
               .eq(OaApprovalInstance::getNodeStatus, "approved");
        return Math.toIntExact(count(wrapper));
    }

    @Override
    public int getCreatedCount(Integer userId) {
        // 统计我发起的审批数量
        LambdaQueryWrapper<OaApproval> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(OaApproval::getCreatorId, userId);
        return Math.toIntExact(approvalMapper.selectCount(wrapper));
    }

    @Override
    public int[] getApprovalStats(Integer userId) {
        int pending = getPendingCount(userId);
        int approved = getApprovedCount(userId);
        int created = getCreatedCount(userId);
        return new int[]{pending, approved, created};
    }

    /**
     * 根据实例 ID 获取流程定义
     *
     * @param instanceId 实例 ID
     * @return 流程定义
     */
    private OaApprovalProcess getProcessByInstanceId(Integer instanceId) {
        OaApprovalInstance instance = getById(instanceId);
        if (instance == null || instance.getProcessId() == null) {
            return null;
        }
        return approvalProcessMapper.selectById(instance.getProcessId());
    }

    /**
     * 获取节点审批人
     *
     * @param node 节点配置
     * @param defaultApprover 默认审批人
     * @return 审批人 ID
     */
    private Integer getNodeApprover(JsonNode node, Integer defaultApprover) {
        if (node.has("approverId")) {
            return node.get("approverId").asInt();
        }
        if (node.has("approverRole")) {
            // 根据角色获取审批人（这里需要根据实际业务实现）
            return defaultApprover;
        }
        return defaultApprover;
    }

    /**
     * 将实体转换为 DTO
     *
     * @param instance 审批流程实例实体
     * @return 审批流程实例 DTO
     */
    private ApprovalInstanceDTO convertToDTO(OaApprovalInstance instance) {
        ApprovalInstanceDTO dto = new ApprovalInstanceDTO();
        BeanUtils.copyProperties(instance, dto);
        return dto;
    }
}
