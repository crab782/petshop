package com.petshop.service.cs;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.cs.ChatbotConversation;
import com.petshop.entity.cs.ChatbotKnowledge;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface ChatbotService extends IService<ChatbotKnowledge> {

    ChatbotKnowledge matchQuestion(String question);

    ChatbotKnowledge matchByKeyword(String keyword);

    ChatbotKnowledge matchByIntent(String message);

    ChatbotConversation chat(String sessionId, String message, Integer userId, Integer merchantId);

    ChatbotConversation recordConversation(String sessionId, String userMessage, String botMessage, Long knowledgeId, BigDecimal confidence, Boolean isTransferred, String transferReason, Integer userId, Integer merchantId);

    void markHelpful(Long conversationId, Boolean isHelpful);

    List<ChatbotConversation> getConversationHistory(String sessionId);

    List<ChatbotConversation> getUserConversations(Integer userId, Integer limit);

    List<ChatbotKnowledge> searchKnowledge(String keyword, Integer limit);

    ChatbotKnowledge createKnowledge(ChatbotKnowledge knowledge);

    ChatbotKnowledge updateKnowledge(Long id, ChatbotKnowledge knowledge);

    void deleteKnowledge(Long id);

    void incrementHitCount(Long knowledgeId);

    void incrementUsefulCount(Long knowledgeId);

    void incrementNotUsefulCount(Long knowledgeId);

    Map<String, Object> getStatistics();

    Double getAverageConfidence();

    Long getTotalConversations();

    Long getTransferredCount();

    Long getHelpfulCount();
}
