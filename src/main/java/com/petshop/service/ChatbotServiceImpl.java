package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.ChatbotRequest;
import com.petshop.dto.ChatbotResponse;
import com.petshop.entity.ChatbotLog;
import com.petshop.mapper.ChatbotLogMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class ChatbotServiceImpl extends ServiceImpl<ChatbotLogMapper, ChatbotLog> implements ChatbotService {

    private final ChatbotLogMapper chatbotLogMapper;
    private final ObjectMapper objectMapper;

    private static final Map<String, IntentConfig> INTENT_PATTERNS = new HashMap<>();
    private static final Map<String, String> INTENT_RESPONSES = new HashMap<>();
    private static final int MAX_ATTEMPTS = 3;
    private static final double CONFIDENCE_THRESHOLD = 0.6;

    static {
        INTENT_PATTERNS.put("order_query", new IntentConfig(
            Arrays.asList("订单", "查询订单", "我的订单", "订单状态", "订单号"),
            "订单查询"
        ));
        INTENT_PATTERNS.put("appointment_query", new IntentConfig(
            Arrays.asList("预约", "挂号", "预约挂号", "看病预约", "预约时间"),
            "预约查询"
        ));
        INTENT_PATTERNS.put("product_query", new IntentConfig(
            Arrays.asList("商品", "宠物用品", "买宠物", "宠物食品", "狗粮", "猫粮"),
            "商品查询"
        ));
        INTENT_PATTERNS.put("service_query", new IntentConfig(
            Arrays.asList("服务", "宠物服务", "洗澡", "美容", "寄养", "宠物医院"),
            "服务查询"
        ));
        INTENT_PATTERNS.put("refund_query", new IntentConfig(
            Arrays.asList("退款", "退货", "申请退款", "退款进度"),
            "退款查询"
        ));
        INTENT_PATTERNS.put("complaint", new IntentConfig(
            Arrays.asList("投诉", "举报", "不满意", "差评", "问题反馈"),
            "投诉建议"
        ));
        INTENT_PATTERNS.put("price_query", new IntentConfig(
            Arrays.asList("价格", "多少钱", "费用", "收费", "优惠"),
            "价格查询"
        ));
        INTENT_PATTERNS.put("pet_care", new IntentConfig(
            Arrays.asList("养宠", "宠物护理", "宠物健康", "疫苗", "驱虫", "绝育"),
            "宠物护理"
        ));
        INTENT_PATTERNS.put("greeting", new IntentConfig(
            Arrays.asList("你好", "您好", "在吗", "客服", "人工"),
            "问候"
        ));
        INTENT_PATTERNS.put("unknown", new IntentConfig(
            Collections.emptyList(),
            "未知意图"
        ));

        INTENT_RESPONSES.put("order_query", "您可以通过以下方式查询订单：\n1. 登录账户后点击【我的订单】\n2. 输入订单号进行查询\n请问您需要查询哪个订单？");
        INTENT_RESPONSES.put("appointment_query", "预约服务流程：\n1. 选择服务类型（医疗/美容/寄养）\n2. 选择门店和时间\n3. 确认预约信息\n请问您需要预约什么服务？");
        INTENT_RESPONSES.put("product_query", "我们提供各类宠物用品，包括：\n- 宠物食品（狗粮、猫粮等）\n- 宠物用品（玩具、窝垫等）\n- 宠物保健品\n请问您需要什么类型的商品？");
        INTENT_RESPONSES.put("service_query", "我们提供以下宠物服务：\n- 宠物医疗：诊疗、疫苗、手术\n- 宠物美容：洗澡、剪毛、造型\n- 宠物寄养：日托、长托\n请问您需要哪种服务？");
        INTENT_RESPONSES.put("refund_query", "退款流程：\n1. 进入【我的订单】\n2. 选择需要退款的订单\n3. 点击【申请退款】\n4. 填写退款原因\n请问您要退款哪个订单？");
        INTENT_RESPONSES.put("complaint", "感谢您的反馈！我们会认真处理您的投诉。请详细描述您遇到的问题，我们会尽快为您解决。");
        INTENT_RESPONSES.put("price_query", "不同服务和商品价格不同，请告诉我您想了解哪方面的价格信息？\n- 医疗服务价格\n- 美容服务价格\n- 商品价格");
        INTENT_RESPONSES.put("pet_care", "宠物护理建议：\n- 定期驱虫和疫苗接种\n- 保持饮食均衡\n- 适量运动\n- 定期体检\n请问您想了解哪方面的护理知识？");
        INTENT_RESPONSES.put("greeting", "您好！我是智能客服小宠，很高兴为您服务！请问有什么可以帮您的？");
        INTENT_RESPONSES.put("unknown", "抱歉，我没有理解您的问题。您可以尝试描述得更具体一些，或者输入【人工】转接人工客服。");
    }

    public ChatbotServiceImpl(ChatbotLogMapper chatbotLogMapper, ObjectMapper objectMapper) {
        this.chatbotLogMapper = chatbotLogMapper;
        this.objectMapper = objectMapper;
    }

    @Override
    @Transactional
    public ChatbotResponse chat(ChatbotRequest request) {
        String sessionId = request.getSessionId();
        if (sessionId == null || sessionId.isEmpty()) {
            sessionId = UUID.randomUUID().toString();
        }

        int attemptCount = request.getAttemptCount() != null ? request.getAttemptCount() : 0;
        attemptCount++;

        String intent = detectIntent(request.getQuestion());
        Object queryResult = null;
        String response;
        boolean needEscalate = false;

        if ("greeting".equals(intent) && attemptCount >= 2) {
            needEscalate = true;
            response = "检测到您可能需要人工服务，正在为您转接...";
        } else if (shouldEscalateToHuman(intent, attemptCount)) {
            needEscalate = true;
            response = "您的问题较为复杂，正在为您转接人工客服，请稍候...";
        } else {
            queryResult = executeQuery(intent, request.getUserId());
            response = generateResponse(intent, queryResult);
        }

        ChatbotLog log = ChatbotLog.builder()
            .userId(request.getUserId())
            .sessionId(sessionId)
            .question(request.getQuestion())
            .intent(intent)
            .intentConfidence(calculateConfidence(request.getQuestion(), intent))
            .response(response)
            .queryResult(serializeQueryResult(queryResult))
            .isEscalated(needEscalate)
            .attemptCount(attemptCount)
            .status("completed")
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
        save(log);

        return ChatbotResponse.builder()
            .response(response)
            .intent(intent)
            .confidence(log.getIntentConfidence())
            .needEscalate(needEscalate)
            .sessionId(sessionId)
            .queryResult(queryResult)
            .suggestion(generateSuggestion(intent))
            .build();
    }

    @Override
    public String detectIntent(String question) {
        if (question == null || question.trim().isEmpty()) {
            return "unknown";
        }

        String normalizedQuestion = question.toLowerCase().trim();
        String bestIntent = "unknown";
        int maxScore = 0;

        for (Map.Entry<String, IntentConfig> entry : INTENT_PATTERNS.entrySet()) {
            String intentName = entry.getKey();
            IntentConfig config = entry.getValue();
            int score = 0;

            for (String keyword : config.getKeywords()) {
                if (normalizedQuestion.contains(keyword.toLowerCase())) {
                    score += keyword.length();
                }
            }

            if (score > maxScore) {
                maxScore = score;
                bestIntent = intentName;
            }
        }

        return bestIntent;
    }

    @Override
    public List<ChatbotLog> queryRelatedLogs(String intent, Long userId) {
        if (userId == null || intent == null) {
            return Collections.emptyList();
        }
        return chatbotLogMapper.findByIntentAndUserId(intent, userId, 5);
    }

    @Override
    public Object executeQuery(String intent, Long userId) {
        Map<String, Object> result = new HashMap<>();
        result.put("intent", intent);
        result.put("timestamp", LocalDateTime.now());

        switch (intent) {
            case "order_query":
                result.put("data", "订单数据模拟");
                result.put("hint", "您可以在个人中心查看详细订单");
                break;
            case "appointment_query":
                result.put("data", "预约数据模拟");
                result.put("hint", "请选择门店和时间进行预约");
                break;
            case "product_query":
                result.put("data", "商品数据模拟");
                result.put("hint", "浏览商品分类了解更多");
                break;
            case "service_query":
                result.put("data", "服务数据模拟");
                result.put("hint", "查看附近门店的服务项目");
                break;
            case "refund_query":
                result.put("data", "退款数据模拟");
                result.put("hint", "退款将在3-5个工作日内处理");
                break;
            default:
                result.put("data", null);
                break;
        }

        return result;
    }

    @Override
    public String generateResponse(String intent, Object queryResult) {
        String baseResponse = INTENT_RESPONSES.getOrDefault(intent, INTENT_RESPONSES.get("unknown"));

        if (queryResult instanceof Map) {
            @SuppressWarnings("unchecked")
            Map<String, Object> result = (Map<String, Object>) queryResult;
            String hint = (String) result.get("hint");
            if (hint != null) {
                return baseResponse + "\n\n提示：" + hint;
            }
        }

        return baseResponse;
    }

    @Override
    public boolean shouldEscalateToHuman(String intent, int attemptCount) {
        if ("complaint".equals(intent)) {
            return true;
        }
        if ("unknown".equals(intent) && attemptCount >= 2) {
            return true;
        }
        return attemptCount >= MAX_ATTEMPTS;
    }

    @Override
    @Transactional
    public ChatbotResponse escalateToHuman(Long userId, String sessionId, String reason) {
        String response = "已为您转接人工客服，客服人员将在1-3分钟内与您联系，请耐心等待。\n" +
            "您也可以继续描述您的问题，客服上线后会第一时间处理。";

        ChatbotLog log = ChatbotLog.builder()
            .userId(userId)
            .sessionId(sessionId)
            .question("转人工: " + reason)
            .intent("escalate")
            .intentConfidence(1.0)
            .response(response)
            .isEscalated(true)
            .attemptCount(0)
            .status("escalated")
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();
        save(log);

        return ChatbotResponse.builder()
            .response(response)
            .intent("escalate")
            .confidence(1.0)
            .needEscalate(true)
            .sessionId(sessionId)
            .build();
    }

    @Override
    @Transactional
    public void saveFeedback(Long logId, String feedback, Integer rating) {
        ChatbotLog log = getById(logId);
        if (log != null) {
            log.setFeedback(feedback);
            log.setFeedbackRating(rating);
            log.setUpdatedAt(LocalDateTime.now());
            updateById(log);
        }
    }

    @Override
    public List<ChatbotLog> getChatHistory(Long userId, String sessionId) {
        if (sessionId != null && !sessionId.isEmpty()) {
            return chatbotLogMapper.findBySessionId(sessionId);
        }
        return chatbotLogMapper.findByUserId(userId);
    }

    @Override
    public List<String> getIntentSuggestions(String partialQuestion) {
        List<String> suggestions = new ArrayList<>();
        
        if (partialQuestion == null || partialQuestion.trim().isEmpty()) {
            suggestions.add("查询订单");
            suggestions.add("预约服务");
            suggestions.add("商品咨询");
            suggestions.add("退款问题");
            suggestions.add("投诉建议");
            return suggestions;
        }

        String normalized = partialQuestion.toLowerCase();
        for (Map.Entry<String, IntentConfig> entry : INTENT_PATTERNS.entrySet()) {
            for (String keyword : entry.getValue().getKeywords()) {
                if (keyword.toLowerCase().contains(normalized) || normalized.contains(keyword.toLowerCase())) {
                    suggestions.add(keyword);
                    if (suggestions.size() >= 5) {
                        return suggestions;
                    }
                }
            }
        }

        return suggestions;
    }

    private double calculateConfidence(String question, String intent) {
        if ("unknown".equals(intent)) {
            return 0.3;
        }

        IntentConfig config = INTENT_PATTERNS.get(intent);
        if (config == null || config.getKeywords().isEmpty()) {
            return 0.5;
        }

        String normalizedQuestion = question.toLowerCase();
        int matchCount = 0;
        for (String keyword : config.getKeywords()) {
            if (normalizedQuestion.contains(keyword.toLowerCase())) {
                matchCount++;
            }
        }

        double confidence = (double) matchCount / config.getKeywords().size();
        return Math.max(CONFIDENCE_THRESHOLD, Math.min(1.0, confidence + 0.3));
    }

    private String serializeQueryResult(Object queryResult) {
        if (queryResult == null) {
            return null;
        }
        try {
            return objectMapper.writeValueAsString(queryResult);
        } catch (JsonProcessingException e) {
            return queryResult.toString();
        }
    }

    private String generateSuggestion(String intent) {
        Map<String, String> suggestions = new HashMap<>();
        suggestions.put("order_query", "您可以输入订单号查询具体订单状态");
        suggestions.put("appointment_query", "回复【预约】开始预约流程");
        suggestions.put("product_query", "回复【商品分类】查看商品分类");
        suggestions.put("service_query", "回复【门店】查找附近门店");
        suggestions.put("refund_query", "回复【退款进度】查询退款状态");
        suggestions.put("complaint", "请详细描述您的问题，我们会尽快处理");
        suggestions.put("price_query", "回复【价目表】查看详细价格");
        suggestions.put("pet_care", "回复【护理指南】获取详细护理建议");

        return suggestions.getOrDefault(intent, "如有其他问题，请随时提问");
    }

    private static class IntentConfig {
        private final List<String> keywords;
        private final String description;

        public IntentConfig(List<String> keywords, String description) {
            this.keywords = keywords;
            this.description = description;
        }

        public List<String> getKeywords() {
            return keywords;
        }

        public String getDescription() {
            return description;
        }
    }
}
