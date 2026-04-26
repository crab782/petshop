package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaApprovalInstance;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 审批流程实例 Mapper 接口
 */
@Mapper
public interface OaApprovalInstanceMapper extends BaseMapper<OaApprovalInstance> {
    
    /**
     * 根据审批 ID 查询实例列表
     *
     * @param approvalId 审批 ID
     * @return 审批流程实例列表
     */
    @Select("SELECT * FROM oa_approval_instance WHERE approval_id = #{approvalId} ORDER BY node_order ASC")
    List<OaApprovalInstance> findByApprovalId(@Param("approvalId") Integer approvalId);
    
    /**
     * 查询待处理的审批实例
     *
     * @param userId 用户 ID
     * @return 待处理的审批实例列表
     */
    @Select("SELECT * FROM oa_approval_instance WHERE node_approver = #{userId} AND node_status = 'pending' ORDER BY created_at DESC")
    List<OaApprovalInstance> findPendingForUser(@Param("userId") Integer userId);
    
    /**
     * 查询用户参与的所有审批实例
     *
     * @param userId 用户 ID
     * @return 审批实例列表
     */
    @Select("SELECT * FROM oa_approval_instance WHERE node_approver = #{userId} ORDER BY created_at DESC")
    List<OaApprovalInstance> findByApprover(@Param("userId") Integer userId);
    
    /**
     * 统计待处理审批数量
     *
     * @param userId 用户 ID
     * @return 待处理审批数量
     */
    @Select("SELECT COUNT(*) FROM oa_approval_instance WHERE node_approver = #{userId} AND node_status = 'pending'")
    int countPendingForUser(@Param("userId") Integer userId);
    
    /**
     * 根据流程实例 ID 查询
     *
     * @param instanceId 流程实例 ID
     * @return 审批流程实例
     */
    @Select("SELECT * FROM oa_approval_instance WHERE id = #{instanceId}")
    OaApprovalInstance getById(@Param("instanceId") Integer instanceId);
}
