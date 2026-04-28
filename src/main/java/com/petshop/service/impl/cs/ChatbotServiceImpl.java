package com.petshop.service.impl.cs;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.cs.ChatbotConversation;
import com.petshop.entity.cs.ChatbotKnowledge;
import com.petshop.mapper.cs.ChatbotConversationMapper;
import com.petshop.mapper.cs.ChatbotKnowledgeMapper;
import com.petshop.service.cs.ChatbotService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Service
public class ChatbotServiceImpl extends ServiceImpl<ChatbotKnowledgeMapper, ChatbotKnowledge> implements ChatbotService {

    @Resource
    private ChatbotKnowledgeMapper knowledgeMapper;

    @Resource
    private ChatbotConversationMapper conversationMapper;

    private static final BigDecimal CONFIDENCE_THRESHOLD = new BigDecimal("0.6");
    private static final Integer MAX_MATCH_RESULTS = 5;

    @Override
    public ChatbotKnowledge matchQuestion(String question) {
        log.info("精确匹配问题: {}", question);
        
        ChatbotKnowledge knowledge = knowledgeMapper.selectByExactMatch(question);
        if (knowledge != null) {
            incrementHitCount(knowledge.getId());
        }
        return knowledge;
    }

    @Override
    public ChatbotKnowledge matchByKeyword(String keyword) {
        log.info("关键词匹配: {}", keyword);
        
        List<ChatbotKnowledge> knowledgeList = knowledgeMapper.selectByKeyword(keyword, MAX_MATCH_RESULTS);
        if (knowledgeList != null && !knowledgeList.isEmpty()) {
            ChatbotKnowledge knowledge = knowledgeList.get(0);
            incrementHitCount(knowledge.getId());
            return knowledge;
        }
        return null;
    }

    @Override
    public ChatbotKnowledge matchByIntent(String message) {
        log.info("意图识别: {}", message);
        
        List<ChatbotKnowledge> allKnowledge = knowledgeMapper.selectList(
            new LambdaQueryWrapper<ChatbotKnowledge>()
                .eq(ChatbotKnowledge::getStatus, "active")
                .orderByDesc(ChatbotKnowledge::getPriority)
        );
        
        ChatbotKnowledge bestMatch = null;
        double bestScore = 0.0;
        
        for (ChatbotKnowledge knowledge : allKnowledge) {
            double score = calculateIntentScore(message, knowledge);
            if (score > bestScore) {
                bestScore = score;
                bestMatch = knowledge;
            }
        }
        
        if (bestMatch != null && bestScore >= CONFIDENCE_THRESHOLD.doubleValue()) {
            incrementHitCount(bestMatch.getId());
            return bestMatch;
        }
        
        return null;
    }

    private double calculateIntentScore(String message, ChatbotKnowledge knowledge) {
        double score = 0.0;
        
        String questionKeywords = knowledge.getQuestionKeywords();
        if (questionKeywords != null && !questionKeywords.isEmpty()) {
            String[] keywords = questionKeywords.split(",");
            for (String keyword : keywords) {
                if (message.contains(keyword.trim())) {
                    score += 0.2;
                }
            }
        }
        
        String intentTags = knowledge.getIntentTags();
        if (intentTags != null && !intentTags.isEmpty()) {
            String[] tags = intentTags.split(",");
            for (String tag : tags) {
                if (message.contains(tag.trim())) {
                    score += 0.3;
                }
            }
        }
        
        String questionPatterns = knowledge.getQuestionPatterns();
        if (questionPatterns != null && !questionPatterns.isEmpty()) {
            try {
                Pattern pattern = Pattern.compile(questionPatterns, Pattern.CASE_INSENSITIVE);
                Matcher matcher = pattern.matcher(message);
                if (matcher.find()) {
                    score += 0.5;
                }
            } catch (Exception e) {
                log.warn("正则表达式匹配失败: {}", questionPatterns, e);
            }
        }
        
        return Math.min(score, 1.0);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ChatbotConversation chat(String sessionId, String message, Integer userId, Integer merchantId) {
        log.info("智能客服对话: sessionId={}, message={}", sessionId, message);
        
        ChatbotKnowledge matchedKnowledge = null;
        BigDecimal confidence = BigDecimal.ZERO;
        Boolean isTransferred = false;
        String transferReason = null;
        
        matchedKnowledge = matchQuestion(message);
        if (matchedKnowledge != null) {
            confidence = BigDecimal.ONE;
        }
        
        if (matchedKnowledge == null) {
            matchedKnowledge = matchByKeyword(message);
            if (matchedKnowledge != null) {
                confidence = new BigDecimal("0.8");
            }
        }
        
        if (matchedKnowledge == null) {
            matchedKnowledge = matchByIntent(message);
            if (matchedKnowledge != null) {
                confidence = new BigDecimal("0.7");
            }
        }
        
        if (matchedKnowledge == null || confidence.compareTo(CONFIDENCE_THRESHOLD) < 0) {
            isTransferred = true;
            transferReason = "未找到匹配的知识库答案，建议转人工客服";
        }
        
        String botMessage = matchedKnowledge != null ? matchedKnowledge.getAnswer() : "抱歉，我无法理解您的问题，正在为您转接人工客服...";
        
        return recordConversation(
            sessionId, 
            message, 
            botMessage, 
            matchedKnowledge != null ? matchedKnowledge.getId() : null,
            confidence,
            isTransferred,
            transferReason,
            userId,
            merchantId
        );
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ChatbotConversation recordConversation(String sessionId, String userMessage, String botMessage, 
                                                   Long knowledgeId, BigDecimal confidence, Boolean isTransferred, 
                                                   String transferReason, Integer userId, Integer merchantId) {
        ChatbotConversation conversation = new ChatbotConversation();
        conversation.setSessionId(sessionId);
        conversation.setUserMessage(userMessage);
        conversation.setBotMessage(botMessage);
        conversation.setMatchedKnowledgeId(knowledgeId);
        conversation.setConfidence(confidence);
        conversation.setIsTransferred(isTransferred != null ? isTransferred : false);
        conversation.setTransferReason(transferReason);
        conversation.setUserId(userId);
        conversation.setMerchantId(merchantId);
        conversation.setCreatedAt(LocalDateTime.now());
        
        conversationMapper.insert(conversation);
        return conversation;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void markHelpful(Long conversationId, Boolean isHelpful) {
        ChatbotConversation conversation = conversationMapper.selectById(conversationId);
        if (conversation != null) {
            conversation.setIsHelpful(isHelpful);
            conversationMapper.updateById(conversation);
            
            if (conversation.getMatchedKnowledgeId() != null) {
                if (isHelpful) {
                    incrementUsefulCount(conversation.getMatchedKnowledgeId());
                } else {
                    incrementNotUsefulCount(conversation.getMatchedKnowledgeId());
                }
            }
        }
    }

    @Override
    public List<ChatbotConversation> getConversationHistory(String sessionId) {
        return conversationMapper.selectBySession(sessionId);
    }

    @Override
    public List<ChatbotConversation> getUserConversations(Integer userId, Integer limit) {
        return conversationMapper.selectRecentByUser(userId, limit != null ? limit : 50);
    }

    @Override
    public List<ChatbotKnowledge> searchKnowledge(String keyword, Integer limit) {
        return knowledgeMapper.selectByKeyword(keyword, limit != null ? limit : 10);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ChatbotKnowledge createKnowledge(ChatbotKnowledge knowledge) {
        if (knowledge.getStatus() == null) {
            knowledge.setStatus("active");
        }
        if (knowledge.getHitCount() == null) {
            knowledge.setHitCount(0);
        }
        if (knowledge.getUsefulCount() == null) {
            knowledge.setUsefulCount(0);
        }
        if (knowledge.getNotUsefulCount() == null) {
            knowledge.setNotUsefulCount(0);
        }
        if (knowledge.getPriority() == null) {
            knowledge.setPriority(0);
        }
        
        knowledgeMapper.insert(knowledge);
        return knowledge;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ChatbotKnowledge updateKnowledge(Long id, ChatbotKnowledge knowledge) {
        ChatbotKnowledge existing = knowledgeMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("知识库记录不存在");
        }
        
        knowledge.setId(id);
        knowledgeMapper.updateById(knowledge);
        return knowledge;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteKnowledge(Long id) {
        knowledgeMapper.deleteById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void incrementHitCount(Long knowledgeId) {
        knowledgeMapper.incrementHitCount(knowledgeId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void incrementUsefulCount(Long knowledgeId) {
        knowledgeMapper.incrementUsefulCount(knowledgeId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void incrementNotUsefulCount(Long knowledgeId) {
        knowledgeMapper.incrementNotUsefulCount(knowledgeId);
    }

    @Override
    public Map<String, Object> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        
        Long totalKnowledge = knowledgeMapper.selectCount(null);
        Long activeKnowledge = knowledgeMapper.countByStatus("active");
        Long totalConversations = conversationMapper.selectCount(null);
        Long transferredCount = conversationMapper.countTransferred();
        Long helpfulCount = conversationMapper.countHelpful();
        Double avgConfidence = conversationMapper.avgConfidence();
        Long todayConversations = conversationMapper.countToday();
        
        stats.put("totalKnowledge", totalKnowledge);
        stats.put("activeKnowledge", activeKnowledge);
        stats.put("totalConversations", totalConversations);
        stats.put("transferredCount", transferredCount);
        stats.put("helpfulCount", helpfulCount);
        stats.put("avgConfidence", avgConfidence != null ? avgConfidence : 0.0);
        stats.put("todayConversations", todayConversations);
        
        return stats;
    }

    @Override
    public Double getAverageConfidence() {
        return conversationMapper.avgConfidence();
    }

    @Override
    public Long getTotalConversations() {
        return conversationMapper.selectCount(null);
    }

    @Override
    public Long getTransferredCount() {
        return conversationMapper.countTransferred();
    }

    @Override
    public Long getHelpfulCount() {
        return conversationMapper.countHelpful();
    }
}
