package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ChatbotLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface ChatbotLogMapper extends BaseMapper<ChatbotLog> {

    @Select("SELECT * FROM chatbot_log WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<ChatbotLog> findByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM chatbot_log WHERE session_id = #{sessionId} ORDER BY created_at ASC")
    List<ChatbotLog> findBySessionId(@Param("sessionId") String sessionId);

    @Select("SELECT * FROM chatbot_log WHERE intent = #{intent} AND user_id = #{userId} ORDER BY created_at DESC LIMIT #{limit}")
    List<ChatbotLog> findByIntentAndUserId(@Param("intent") String intent, 
                                            @Param("userId") Long userId, 
                                            @Param("limit") int limit);

    @Select("SELECT * FROM chatbot_log WHERE user_id = #{userId} AND is_escalated = true ORDER BY created_at DESC")
    List<ChatbotLog> findEscalatedByUserId(@Param("userId") Long userId);

    @Select("SELECT COUNT(*) FROM chatbot_log WHERE user_id = #{userId} AND session_id = #{sessionId}")
    int countByUserIdAndSessionId(@Param("userId") Long userId, @Param("sessionId") String sessionId);

    @Select("SELECT DISTINCT intent FROM chatbot_log WHERE user_id = #{userId} AND intent IS NOT NULL")
    List<String> findDistinctIntentsByUserId(@Param("userId") Long userId);
}
