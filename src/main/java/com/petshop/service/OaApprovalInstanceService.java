package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.oa.ApprovalInstanceDTO;
import com.petshop.entity.OaApprovalInstance;
import com.petshop.entity.OaApprovalProcess;

import java.util.List;

/**
 * 审批流程实例服务接口
 */
public interface OaApprovalInstanceService extends IService<OaApprovalInstance> {
    
    /**
     * 创建审批流程实例
     *
     * @param approvalId 审批 ID
     * @param process 审批流程定义
     * @param applicantId 申请人 ID
     * @param applicantName 申请人姓名
     * @return 流程实例 ID
     */
    Integer createInstance(Integer approvalId, OaApprovalProcess process, 
                          Integer applicantId, String applicantName);
    
    /**
     * 根据审批 ID 查询流程实例列表
     *
     * @param approvalId 审批 ID
     * @return 流程实例列表
     */
    List<ApprovalInstanceDTO> getInstancesByApprovalId(Integer approvalId);
    
    /**
     * 查询待我审批的流程实例
     *
     * @param userId 用户 ID
     * @return 待审批流程实例列表
     */
    List<ApprovalInstanceDTO> getPendingInstancesForUser(Integer userId);
    
    /**
     * 查询我参与的所有流程实例
     *
     * @param userId 用户 ID
     * @return 流程实例列表
     */
    List<ApprovalInstanceDTO> getMyInstances(Integer userId);
    
    /**
     * 查询我发起的所有流程实例
     *
     * @param userId 用户 ID
     * @return 流程实例列表
     */
    List<ApprovalInstanceDTO> getMyCreatedInstances(Integer userId);
    
    /**
     * 审批通过
     *
     * @param instanceId 流程实例 ID
     * @param userId 审批人 ID
     * @param opinion 审批意见
     * @return 是否成功
     */
    boolean approve(Integer instanceId, Integer userId, String opinion);
    
    /**
     * 审批拒绝
     *
     * @param instanceId 流程实例 ID
     * @param userId 审批人 ID
     * @param reason 拒绝原因
     * @return 是否成功
     */
    boolean reject(Integer instanceId, Integer userId, String reason);
    
    /**
     * 转交审批
     *
     * @param instanceId 流程实例 ID
     * @param userId 当前审批人 ID
     * @param newApproverId 新审批人 ID
     * @param reason 转交原因
     * @return 是否成功
     */
    boolean transfer(Integer instanceId, Integer userId, Integer newApproverId, String reason);
    
    /**
     * 撤回审批（仅发起人可撤回）
     *
     * @param instanceId 流程实例 ID
     * @param userId 发起人 ID
     * @return 是否成功
     */
    boolean withdraw(Integer instanceId, Integer userId);
    
    /**
     * 获取当前待审批的实例
     *
     * @param instanceId 流程实例 ID
     * @return 流程实例
     */
    OaApprovalInstance getCurrentInstance(Integer instanceId);
    
    /**
     * 统计待审批数量
     *
     * @param userId 用户 ID
     * @return 待审批数量
     */
    int getPendingCount(Integer userId);
    
    /**
     * 统计已审批数量
     *
     * @param userId 用户 ID
     * @return 已审批数量
     */
    int getApprovedCount(Integer userId);
    
    /**
     * 统计我发起的审批数量
     *
     * @param userId 用户 ID
     * @return 发起的审批数量
     */
    int getCreatedCount(Integer userId);
    
    /**
     * 获取审批统计信息
     *
     * @param userId 用户 ID
     * @return 统计信息数组 [待审批，已审批，我发起的]
     */
    int[] getApprovalStats(Integer userId);
}
