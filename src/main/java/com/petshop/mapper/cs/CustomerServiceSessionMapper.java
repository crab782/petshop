package com.petshop.mapper.cs;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.cs.CustomerServiceSession;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface CustomerServiceSessionMapper extends BaseMapper<CustomerServiceSession> {

    @Select("SELECT COUNT(*) FROM customer_service_session WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM customer_service_session WHERE agent_id = #{agentId} AND status IN ('waiting', 'active')")
    Long countActiveByAgent(@Param("agentId") Integer agentId);

    @Select("SELECT COUNT(*) FROM customer_service_session WHERE DATE(created_at) = CURDATE()")
    Long countToday();

    @Select("SELECT COUNT(*) FROM customer_service_session WHERE DATE(created_at) = CURDATE() AND status = 'completed'")
    Long countTodayCompleted();

    @Select("SELECT AVG(service_duration) FROM customer_service_session WHERE status = 'completed' AND service_duration IS NOT NULL")
    Double avgServiceDuration();

    @Select("SELECT AVG(wait_duration) FROM customer_service_session WHERE wait_duration IS NOT NULL")
    Double avgWaitDuration();

    @Select("SELECT AVG(satisfaction_rating) FROM customer_service_session WHERE satisfaction_rating IS NOT NULL")
    Double avgSatisfaction();

    @Select("SELECT status, COUNT(*) as count FROM customer_service_session GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT channel, COUNT(*) as count FROM customer_service_session GROUP BY channel")
    List<Map<String, Object>> countGroupByChannel();

    @Select("SELECT * FROM customer_service_session WHERE user_id = #{userId} ORDER BY created_at DESC LIMIT #{limit}")
    List<CustomerServiceSession> selectRecentByUser(@Param("userId") Integer userId, @Param("limit") Integer limit);

    @Select("SELECT * FROM customer_service_session WHERE agent_id = #{agentId} AND status = 'active' ORDER BY created_at DESC")
    List<CustomerServiceSession> selectActiveByAgent(@Param("agentId") Integer agentId);
}
