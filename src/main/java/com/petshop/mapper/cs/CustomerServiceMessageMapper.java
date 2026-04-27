package com.petshop.mapper.cs;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.cs.CustomerServiceMessage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface CustomerServiceMessageMapper extends BaseMapper<CustomerServiceMessage> {

    @Select("SELECT COUNT(*) FROM customer_service_message WHERE session_id = #{sessionId}")
    Long countBySession(@Param("sessionId") Long sessionId);

    @Select("SELECT COUNT(*) FROM customer_service_message WHERE session_id = #{sessionId} AND sender_type = #{senderType}")
    Long countBySessionAndSender(@Param("sessionId") Long sessionId, @Param("senderType") String senderType);

    @Select("SELECT * FROM customer_service_message WHERE session_id = #{sessionId} ORDER BY created_at ASC")
    List<CustomerServiceMessage> selectBySession(@Param("sessionId") Long sessionId);

    @Select("SELECT * FROM customer_service_message WHERE session_id = #{sessionId} ORDER BY created_at DESC LIMIT 1")
    CustomerServiceMessage selectLastMessage(@Param("sessionId") Long sessionId);

    @Select("SELECT COUNT(*) FROM customer_service_message WHERE session_id = #{sessionId} AND is_read = FALSE AND sender_type != 'agent'")
    Long countUnreadBySession(@Param("sessionId") Long sessionId);

    @Update("UPDATE customer_service_message SET is_read = TRUE, read_time = NOW() WHERE session_id = #{sessionId} AND is_read = FALSE")
    int markAllAsRead(@Param("sessionId") Long sessionId);

    @Select("SELECT COUNT(*) FROM customer_service_message WHERE DATE(created_at) = CURDATE()")
    Long countToday();

    @Select("SELECT message_type, COUNT(*) as count FROM customer_service_message GROUP BY message_type")
    List<java.util.Map<String, Object>> countGroupByType();
}
