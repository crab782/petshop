package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ApprovalWorkflow;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ApprovalWorkflowMapper extends BaseMapper<ApprovalWorkflow> {

    @Select("SELECT COUNT(*) FROM approval_workflow WHERE current_approver_id = #{userId} AND status = 'PENDING'")
    int countPendingByApprover(@Param("userId") Long userId);

    @Select("SELECT COUNT(*) FROM approval_workflow WHERE applicant_id = #{userId} AND status = 'PENDING'")
    int countPendingByApplicant(@Param("userId") Long userId);

    @Select("SELECT * FROM approval_workflow WHERE current_approver_id = #{userId} AND status = 'PENDING' ORDER BY urgency_level DESC, created_at DESC")
    List<ApprovalWorkflow> findPendingByApprover(@Param("userId") Long userId);

    @Select("SELECT * FROM approval_workflow WHERE applicant_id = #{userId} ORDER BY created_at DESC")
    List<ApprovalWorkflow> findByApplicant(@Param("userId") Long userId);

    @Select("SELECT * FROM approval_workflow WHERE status = 'PENDING' ORDER BY urgency_level DESC, created_at DESC")
    List<ApprovalWorkflow> findAllPending();

    @Select("SELECT * FROM approval_workflow WHERE business_id = #{businessId} AND business_type = #{businessType} ORDER BY created_at DESC")
    List<ApprovalWorkflow> findByBusiness(@Param("businessId") Long businessId, @Param("businessType") String businessType);
}
