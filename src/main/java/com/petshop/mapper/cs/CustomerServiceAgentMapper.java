package com.petshop.mapper.cs;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.cs.CustomerServiceAgent;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;
import java.util.Map;

@Mapper
public interface CustomerServiceAgentMapper extends BaseMapper<CustomerServiceAgent> {

    @Select("SELECT COUNT(*) FROM customer_service_agent WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM customer_service_agent WHERE merchant_id = #{merchantId}")
    Long countByMerchant(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM customer_service_agent WHERE status = 'online' AND current_concurrent < max_concurrent ORDER BY current_concurrent ASC")
    List<CustomerServiceAgent> selectAvailableAgents();

    @Select("SELECT * FROM customer_service_agent WHERE merchant_id = #{merchantId} AND status = 'online' AND current_concurrent < max_concurrent ORDER BY current_concurrent ASC")
    List<CustomerServiceAgent> selectAvailableByMerchant(@Param("merchantId") Integer merchantId);

    @Update("UPDATE customer_service_agent SET current_concurrent = current_concurrent + 1 WHERE id = #{agentId}")
    int incrementConcurrent(@Param("agentId") Integer agentId);

    @Update("UPDATE customer_service_agent SET current_concurrent = current_concurrent - 1 WHERE id = #{agentId} AND current_concurrent > 0")
    int decrementConcurrent(@Param("agentId") Integer agentId);

    @Update("UPDATE customer_service_agent SET total_sessions = total_sessions + 1 WHERE id = #{agentId}")
    int incrementTotalSessions(@Param("agentId") Integer agentId);

    @Update("UPDATE customer_service_agent SET total_messages = total_messages + 1 WHERE id = #{agentId}")
    int incrementTotalMessages(@Param("agentId") Integer agentId);

    @Select("SELECT status, COUNT(*) as count FROM customer_service_agent GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT agent_type, COUNT(*) as count FROM customer_service_agent GROUP BY agent_type")
    List<Map<String, Object>> countGroupByType();

    @Select("SELECT AVG(avg_satisfaction) FROM customer_service_agent WHERE avg_satisfaction IS NOT NULL")
    Double avgSatisfaction();
}
