package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ApprovalHistory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ApprovalHistoryMapper extends BaseMapper<ApprovalHistory> {

    @Select("SELECT * FROM approval_history WHERE workflow_id = #{workflowId} ORDER BY node_order ASC, operated_at ASC")
    List<ApprovalHistory> findByWorkflowId(@Param("workflowId") Long workflowId);

    @Select("SELECT MAX(node_order) FROM approval_history WHERE workflow_id = #{workflowId}")
    Integer findMaxNodeOrder(@Param("workflowId") Long workflowId);
}
