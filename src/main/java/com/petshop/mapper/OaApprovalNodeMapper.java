package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaApprovalNode;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaApprovalNodeMapper extends BaseMapper<OaApprovalNode> {
    
    @Select("SELECT * FROM oa_approval_node WHERE approval_id = #{approvalId} ORDER BY node_order ASC")
    List<OaApprovalNode> findByApprovalId(@Param("approvalId") Long approvalId);
    
    @Select("SELECT * FROM oa_approval_node WHERE approval_id = #{approvalId} AND node_status = 'pending' ORDER BY node_order ASC LIMIT 1")
    OaApprovalNode findCurrentNode(@Param("approvalId") Long approvalId);
    
    @Select("SELECT * FROM oa_approval_node WHERE approval_id = #{approvalId} AND node_approver = #{userId} AND node_status = 'pending'")
    List<OaApprovalNode> findPendingNodes(@Param("approvalId") Long approvalId, @Param("userId") Long userId);
    
    @Select("SELECT COUNT(*) FROM oa_approval_node WHERE approval_id = #{approvalId} AND node_status = 'pending'")
    int countPendingNodes(@Param("approvalId") Long approvalId);
}
