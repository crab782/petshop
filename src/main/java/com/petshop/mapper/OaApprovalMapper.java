package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaApproval;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaApprovalMapper extends BaseMapper<OaApproval> {
    
    @Select("SELECT COUNT(*) FROM oa_approval WHERE merchant_id = #{merchantId} AND status = 'pending'")
    int countPendingApprovals(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_approval WHERE merchant_id = #{merchantId} AND status = 'approved'")
    int countApprovedApprovals(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_approval WHERE merchant_id = #{merchantId} AND status = 'rejected'")
    int countRejectedApprovals(@Param("merchantId") Long merchantId);
    
    @Select("""
        SELECT DISTINCT a.* FROM oa_approval a
        JOIN oa_approval_node n ON a.id = n.approval_id
        WHERE n.node_approver = #{userId} AND n.node_status = 'pending'
        ORDER BY a.created_at DESC
        """)
    List<OaApproval> findPendingForUser(@Param("userId") Long userId);
    
    @Select("""
        SELECT DISTINCT a.* FROM oa_approval a
        JOIN oa_approval_node n ON a.id = n.approval_id
        WHERE n.node_approver = #{userId}
        ORDER BY a.created_at DESC
        """)
    List<OaApproval> findByApprover(@Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_approval WHERE merchant_id = #{merchantId} AND creator_id = #{userId} ORDER BY created_at DESC")
    List<OaApproval> findByCreator(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
}
