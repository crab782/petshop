package com.petshop.mapper.cs;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.cs.ChatbotConversation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface ChatbotConversationMapper extends BaseMapper<ChatbotConversation> {

    @Select("SELECT COUNT(*) FROM chatbot_conversation WHERE user_id = #{userId}")
    Long countByUser(@Param("userId") Integer userId);

    @Select("SELECT COUNT(*) FROM chatbot_conversation WHERE merchant_id = #{merchantId}")
    Long countByMerchant(@Param("merchantId") Integer merchantId);

    @Select("SELECT COUNT(*) FROM chatbot_conversation WHERE session_id = #{sessionId}")
    Long countBySession(@Param("sessionId") String sessionId);

    @Select("SELECT COUNT(*) FROM chatbot_conversation WHERE matched_knowledge_id = #{knowledgeId}")
    Long countByKnowledge(@Param("knowledgeId") Long knowledgeId);

    @Select("SELECT COUNT(*) FROM chatbot_conversation WHERE is_transferred = TRUE")
    Long countTransferred();

    @Select("SELECT AVG(confidence) FROM chatbot_conversation WHERE confidence IS NOT NULL")
    Double avgConfidence();

    @Select("SELECT * FROM chatbot_conversation WHERE user_id = #{userId} ORDER BY created_at DESC LIMIT #{limit}")
    List<ChatbotConversation> selectRecentByUser(@Param("userId") Integer userId, @Param("limit") Integer limit);

    @Select("SELECT * FROM chatbot_conversation WHERE session_id = #{sessionId} ORDER BY created_at ASC")
    List<ChatbotConversation> selectBySession(@Param("sessionId") String sessionId);

    @Select("SELECT * FROM chatbot_conversation WHERE matched_knowledge_id = #{knowledgeId} ORDER BY created_at DESC LIMIT #{limit}")
    List<ChatbotConversation> selectByKnowledge(@Param("knowledgeId") Long knowledgeId, @Param("limit") Integer limit);

    @Select("SELECT COUNT(*) FROM chatbot_conversation WHERE DATE(created_at) = CURDATE()")
    Long countToday();

    @Select("SELECT COUNT(*) FROM chatbot_conversation WHERE is_helpful = TRUE")
    Long countHelpful();
}
