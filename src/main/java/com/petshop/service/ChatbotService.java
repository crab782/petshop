package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.ChatbotRequest;
import com.petshop.dto.ChatbotResponse;
import com.petshop.entity.ChatbotLog;

import java.util.List;

public interface ChatbotService extends IService<ChatbotLog> {

    ChatbotResponse chat(ChatbotRequest request);

    String detectIntent(String question);

    List<ChatbotLog> queryRelatedLogs(String intent, Long userId);

    Object executeQuery(String intent, Long userId);

    String generateResponse(String intent, Object queryResult);

    boolean shouldEscalateToHuman(String intent, int attemptCount);

    ChatbotResponse escalateToHuman(Long userId, String sessionId, String reason);

    void saveFeedback(Long logId, String feedback, Integer rating);

    List<ChatbotLog> getChatHistory(Long userId, String sessionId);

    List<String> getIntentSuggestions(String partialQuestion);
}
