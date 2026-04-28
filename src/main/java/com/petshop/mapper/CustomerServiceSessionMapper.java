package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CustomerServiceSession;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface CustomerServiceSessionMapper extends BaseMapper<CustomerServiceSession> {

    @Select("SELECT * FROM customer_service_session WHERE agent_id = #{agentId} AND status IN ('waiting', 'in_progress') ORDER BY priority DESC, created_at ASC")
    List<CustomerServiceSession> findPendingSessionsByAgentId(@Param("agentId") Long agentId);

    @Select("SELECT * FROM customer_service_session WHERE status = 'waiting' ORDER BY priority DESC, created_at ASC")
    List<CustomerServiceSession> findWaitingSessions();

    @Select("SELECT * FROM customer_service_session WHERE status = 'waiting' AND session_type = #{sessionType} ORDER BY priority DESC, created_at ASC")
    List<CustomerServiceSession> findWaitingSessionsByType(@Param("sessionType") String sessionType);

    @Select("SELECT * FROM customer_service_session WHERE agent_id = #{agentId} ORDER BY created_at DESC")
    List<CustomerServiceSession> findByAgentId(@Param("agentId") Long agentId);

    @Select("SELECT * FROM customer_service_session WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<CustomerServiceSession> findByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM customer_service_session WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<CustomerServiceSession> findByMerchantId(@Param("merchantId") Long merchantId);

    @Select("SELECT * FROM customer_service_session WHERE status = #{status} ORDER BY priority DESC, created_at ASC")
    List<CustomerServiceSession> findByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM customer_service_session WHERE agent_id = #{agentId} AND status IN ('waiting', 'in_progress')")
    int countActiveByAgentId(@Param("agentId") Long agentId);

    @Select("SELECT COUNT(*) FROM customer_service_session WHERE status = 'waiting'")
    int countWaitingSessions();

    @Select("SELECT AVG(quality_score) FROM customer_service_session WHERE agent_id = #{agentId} AND quality_score IS NOT NULL")
    Double getAvgQualityScoreByAgentId(@Param("agentId") Long agentId);

    @Select("SELECT AVG(satisfaction_score) FROM customer_service_session WHERE agent_id = #{agentId} AND satisfaction_score IS NOT NULL")
    Double getAvgSatisfactionScoreByAgentId(@Param("agentId") Long agentId);

    @Update("UPDATE customer_service_session SET status = #{status}, updated_at = NOW() WHERE id = #{sessionId}")
    int updateStatus(@Param("sessionId") Long sessionId, @Param("status") String status);

    @Update("UPDATE customer_service_session SET agent_id = #{agentId}, agent_name = #{agentName}, status = 'in_progress', connected_at = NOW(), updated_at = NOW() WHERE id = #{sessionId}")
    int assignSession(@Param("sessionId") Long sessionId, @Param("agentId") Long agentId, @Param("agentName") String agentName);

    @Update("UPDATE customer_service_session SET recording_url = #{recordingUrl}, call_duration = #{duration}, updated_at = NOW() WHERE id = #{sessionId}")
    int updateCallRecord(@Param("sessionId") Long sessionId, @Param("recordingUrl") String recordingUrl, @Param("duration") Integer duration);

    @Update("UPDATE customer_service_session SET quality_score = #{qualityScore}, quality_comment = #{qualityComment}, quality_checker_id = #{qualityCheckerId}, quality_check_time = NOW(), updated_at = NOW() WHERE id = #{sessionId}")
    int updateQualityCheck(@Param("sessionId") Long sessionId, @Param("qualityScore") Integer qualityScore, @Param("qualityComment") String qualityComment, @Param("qualityCheckerId") Long qualityCheckerId);
}
