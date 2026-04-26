package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaApprovalRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaApprovalRecordMapper extends BaseMapper<OaApprovalRecord> {
    
    @Select("SELECT * FROM oa_approval_record WHERE approval_id = #{approvalId} ORDER BY created_at ASC")
    List<OaApprovalRecord> findByApprovalId(@Param("approvalId") Long approvalId);
    
    @Select("SELECT * FROM oa_approval_record WHERE approval_id = #{approvalId} AND node_id = #{nodeId} ORDER BY created_at ASC")
    List<OaApprovalRecord> findByNodeId(@Param("approvalId") Long approvalId, @Param("nodeId") Long nodeId);
    
    @Select("SELECT COUNT(*) FROM oa_approval_record WHERE approval_id = #{approvalId} AND action = 'approve'")
    int countApproveActions(@Param("approvalId") Long approvalId);
    
    @Select("SELECT COUNT(*) FROM oa_approval_record WHERE approval_id = #{approvalId} AND action = 'reject'")
    int countRejectActions(@Param("approvalId") Long approvalId);
}
