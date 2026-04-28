package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ChatbotRequest;
import com.petshop.dto.ChatbotResponse;
import com.petshop.entity.ChatbotLog;
import com.petshop.service.ChatbotService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Tag(name = "智能客服", description = "智能客服相关接口")
@RestController
@RequestMapping("/api/v1/chatbot")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    private Long getCurrentUserId() {
        return 1L;
    }

    @Operation(summary = "智能对话", description = "与智能客服进行对话，自动识别意图并返回回复")
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<ChatbotResponse>> chat(
            @Valid @RequestBody @Parameter(description = "对话请求") ChatbotRequest request) {
        if (request.getUserId() == null) {
            request = ChatbotRequest.builder()
                .question(request.getQuestion())
                .userId(getCurrentUserId())
                .sessionId(request.getSessionId())
                .attemptCount(request.getAttemptCount())
                .build();
        }

        ChatbotResponse response = chatbotService.chat(request);
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "转人工客服", description = "将对话转接给人工客服")
    @PostMapping("/escalate")
    public ResponseEntity<ApiResponse<ChatbotResponse>> escalateToHuman(
            @RequestBody @Parameter(description = "转人工请求") Map<String, String> body) {
        Long userId = getCurrentUserId();
        String sessionId = body.get("sessionId");
        String reason = body.get("reason");

        if (sessionId == null || sessionId.isEmpty()) {
            sessionId = java.util.UUID.randomUUID().toString();
        }

        ChatbotResponse response = chatbotService.escalateToHuman(userId, sessionId, reason);
        return ResponseEntity.ok(ApiResponse.success(response, "已为您转接人工客服"));
    }

    @Operation(summary = "获取聊天历史", description = "获取用户的聊天历史记录")
    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<ChatbotLog>>> getChatHistory(
            @RequestParam(required = false) @Parameter(description = "会话ID") String sessionId) {
        Long userId = getCurrentUserId();
        List<ChatbotLog> history = chatbotService.getChatHistory(userId, sessionId);
        return ResponseEntity.ok(ApiResponse.success(history));
    }

    @Operation(summary = "提交反馈", description = "对智能客服回复进行评价反馈")
    @PostMapping("/feedback")
    public ResponseEntity<ApiResponse<Boolean>> submitFeedback(
            @RequestBody @Parameter(description = "反馈请求") Map<String, Object> body) {
        Long logId = Long.valueOf(body.get("logId").toString());
        String feedback = (String) body.get("feedback");
        Integer rating = body.get("rating") != null ? Integer.valueOf(body.get("rating").toString()) : null;

        chatbotService.saveFeedback(logId, feedback, rating);
        return ResponseEntity.ok(ApiResponse.success(true, "感谢您的反馈"));
    }

    @Operation(summary = "获取意图建议", description = "根据部分输入获取可能的意图建议")
    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<List<String>>> getSuggestions(
            @RequestParam(required = false) @Parameter(description = "部分输入内容") String query) {
        List<String> suggestions = chatbotService.getIntentSuggestions(query);
        return ResponseEntity.ok(ApiResponse.success(suggestions));
    }

    @Operation(summary = "检测意图", description = "检测用户问题的意图类型")
    @PostMapping("/detect-intent")
    public ResponseEntity<ApiResponse<Map<String, Object>>> detectIntent(
            @RequestBody @Parameter(description = "意图检测请求") Map<String, String> body) {
        String question = body.get("question");
        if (question == null || question.trim().isEmpty()) {
            return ResponseEntity.ok(ApiResponse.error(400, "问题不能为空"));
        }

        String intent = chatbotService.detectIntent(question);
        Map<String, Object> result = new HashMap<>();
        result.put("intent", intent);
        result.put("question", question);

        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @Operation(summary = "获取对话统计", description = "获取用户的对话统计数据")
    @GetMapping("/stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getChatStats() {
        Long userId = getCurrentUserId();
        List<ChatbotLog> allLogs = chatbotService.getChatHistory(userId, null);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalConversations", allLogs.size());
        stats.put("escalatedCount", allLogs.stream().filter(l -> Boolean.TRUE.equals(l.getIsEscalated())).count());

        Map<String, Long> intentCounts = new HashMap<>();
        for (ChatbotLog log : allLogs) {
            String intent = log.getIntent();
            intentCounts.put(intent, intentCounts.getOrDefault(intent, 0L) + 1);
        }
        stats.put("intentDistribution", intentCounts);

        double avgRating = allLogs.stream()
            .filter(l -> l.getFeedbackRating() != null)
            .mapToInt(ChatbotLog::getFeedbackRating)
            .average()
            .orElse(0.0);
        stats.put("averageRating", avgRating);

        return ResponseEntity.ok(ApiResponse.success(stats));
    }
}
