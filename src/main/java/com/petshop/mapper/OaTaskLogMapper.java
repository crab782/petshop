package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaTaskLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface OaTaskLogMapper extends BaseMapper<OaTaskLog> {
    
    @Select("SELECT * FROM oa_task_log WHERE task_id = #{taskId} ORDER BY created_at ASC")
    List<OaTaskLog> findByTaskId(@Param("taskId") Long taskId);
    
    @Select("SELECT * FROM oa_task_log WHERE task_id = #{taskId} AND log_type = 'progress' ORDER BY created_at DESC")
    List<OaTaskLog> findProgressLogs(@Param("taskId") Long taskId);
    
    @Select("SELECT * FROM oa_task_log WHERE task_id = #{taskId} AND log_type = 'comment' ORDER BY created_at DESC")
    List<OaTaskLog> findCommentLogs(@Param("taskId") Long taskId);
    
    @Select("SELECT COUNT(*) FROM oa_task_log WHERE task_id = #{taskId}")
    int countByTaskId(@Param("taskId") Long taskId);
}
