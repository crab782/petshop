package com.petshop.mapper.cs;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.cs.ComplaintEscalation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface ComplaintEscalationMapper extends BaseMapper<ComplaintEscalation> {

    @Select("SELECT COUNT(*) FROM complaint_escalation WHERE complaint_id = #{complaintId}")
    Long countByComplaint(@Param("complaintId") Long complaintId);

    @Select("SELECT COUNT(*) FROM complaint_escalation WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM complaint_escalation WHERE to_handler_id = #{handlerId} AND status = 'pending'")
    Long countPendingByHandler(@Param("handlerId") Integer handlerId);

    @Select("SELECT COUNT(*) FROM complaint_escalation WHERE is_timeout = TRUE")
    Long countTimeout();

    @Select("SELECT * FROM complaint_escalation WHERE complaint_id = #{complaintId} ORDER BY created_at DESC")
    List<ComplaintEscalation> selectByComplaint(@Param("complaintId") Long complaintId);

    @Select("SELECT * FROM complaint_escalation WHERE to_handler_id = #{handlerId} AND status = 'pending' ORDER BY created_at ASC")
    List<ComplaintEscalation> selectPendingByHandler(@Param("handlerId") Integer handlerId);

    @Select("SELECT escalation_type, COUNT(*) as count FROM complaint_escalation GROUP BY escalation_type")
    List<Map<String, Object>> countGroupByType();

    @Select("SELECT to_level, COUNT(*) as count FROM complaint_escalation GROUP BY to_level")
    List<Map<String, Object>> countGroupByLevel();

    @Select("SELECT COUNT(*) FROM complaint_escalation WHERE DATE(created_at) = CURDATE()")
    Long countToday();
}
