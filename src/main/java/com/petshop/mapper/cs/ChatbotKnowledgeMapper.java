package com.petshop.mapper.cs;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.cs.ChatbotKnowledge;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;
import java.util.Map;

@Mapper
public interface ChatbotKnowledgeMapper extends BaseMapper<ChatbotKnowledge> {

    @Select("SELECT COUNT(*) FROM chatbot_knowledge WHERE status = #{status}")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT COUNT(*) FROM chatbot_knowledge WHERE category_id = #{categoryId}")
    Long countByCategory(@Param("categoryId") Long categoryId);

    @Select("SELECT * FROM chatbot_knowledge WHERE status = 'active' AND match_type = 'exact' AND question = #{question} LIMIT 1")
    ChatbotKnowledge selectByExactMatch(@Param("question") String question);

    @Select("SELECT * FROM chatbot_knowledge WHERE status = 'active' AND match_type = 'keyword' AND (question_keywords LIKE CONCAT('%', #{keyword}, '%') OR question LIKE CONCAT('%', #{keyword}, '%')) ORDER BY priority DESC, hit_count DESC LIMIT #{limit}")
    List<ChatbotKnowledge> selectByKeyword(@Param("keyword") String keyword, @Param("limit") Integer limit);

    @Select("SELECT * FROM chatbot_knowledge WHERE status = 'active' AND category_id = #{categoryId} ORDER BY priority DESC, hit_count DESC")
    List<ChatbotKnowledge> selectByCategory(@Param("categoryId") Long categoryId);

    @Update("UPDATE chatbot_knowledge SET hit_count = hit_count + 1, last_hit_time = NOW() WHERE id = #{id}")
    int incrementHitCount(@Param("id") Long id);

    @Update("UPDATE chatbot_knowledge SET useful_count = useful_count + 1 WHERE id = #{id}")
    int incrementUsefulCount(@Param("id") Long id);

    @Update("UPDATE chatbot_knowledge SET not_useful_count = not_useful_count + 1 WHERE id = #{id}")
    int incrementNotUsefulCount(@Param("id") Long id);

    @Select("SELECT status, COUNT(*) as count FROM chatbot_knowledge GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT category_id, COUNT(*) as count FROM chatbot_knowledge GROUP BY category_id")
    List<Map<String, Object>> countGroupByCategory();

    @Select("SELECT match_type, COUNT(*) as count FROM chatbot_knowledge GROUP BY match_type")
    List<Map<String, Object>> countGroupByMatchType();

    @Select("SELECT * FROM chatbot_knowledge WHERE status = 'active' ORDER BY hit_count DESC LIMIT #{limit}")
    List<ChatbotKnowledge> selectTopHit(@Param("limit") Integer limit);

    @Select("SELECT AVG(accuracy_rate) FROM chatbot_knowledge WHERE accuracy_rate IS NOT NULL")
    Double avgAccuracy();
}
