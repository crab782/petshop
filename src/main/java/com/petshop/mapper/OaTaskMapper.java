package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaTask;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface OaTaskMapper extends BaseMapper<OaTask> {
    
    @Select("SELECT COUNT(*) FROM oa_task WHERE merchant_id = #{merchantId} AND status = 'pending'")
    int countPendingTasks(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_task WHERE merchant_id = #{merchantId} AND status = 'in_progress'")
    int countInProgressTasks(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_task WHERE merchant_id = #{merchantId} AND status = 'completed'")
    int countCompletedTasks(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_task WHERE merchant_id = #{merchantId} AND (assignee_id = #{userId} OR creator_id = #{userId})")
    int countMyTasks(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("""
        SELECT * FROM oa_task 
        WHERE merchant_id = #{merchantId} 
        AND (assignee_id = #{userId} OR creator_id = #{userId})
        ORDER BY created_at DESC
        """)
    List<OaTask> findByUser(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("""
        SELECT * FROM oa_task 
        WHERE merchant_id = #{merchantId} 
        AND assignee_id = #{userId} 
        AND status IN ('pending', 'in_progress')
        ORDER BY priority DESC, due_date ASC
        """)
    List<OaTask> findActiveTasks(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("""
        SELECT * FROM oa_task 
        WHERE merchant_id = #{merchantId} 
        AND assignee_id = #{userId} 
        AND due_date < #{now} 
        AND status NOT IN ('completed', 'cancelled')
        ORDER BY due_date ASC
        """)
    List<OaTask> findOverdueTasks(@Param("merchantId") Long merchantId, @Param("userId") Long userId, @Param("now") LocalDateTime now);
}
