package com.petshop.controller.api;

import com.petshop.dto.ApiResponse;
import com.petshop.dto.ChatbotRequest;
import com.petshop.dto.ChatbotResponse;
import com.petshop.entity.ChatbotLog;
import com.petshop.service.ChatbotService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("ChatbotController 单元测试")
class ChatbotControllerTest {

    @Mock
    private ChatbotService chatbotService;

    private ChatbotController controller;

    @BeforeEach
    void setUp() {
        controller = new ChatbotController(chatbotService);
    }

    private ChatbotLog log(String intent, Boolean escalated, Integer rating) {
        ChatbotLog log = new ChatbotLog();
        log.setIntent(intent);
        log.setIsEscalated(escalated);
        log.setFeedbackRating(rating);
        return log;
    }

    @Nested
    @DisplayName("对话接口")
    class ChatTests {

        @Test
        @DisplayName("缺少 userId 时补默认用户 1 并返回服务层结果")
        void chatFillsDefaultUserId() {
            // Arrange
            ChatbotResponse mockResponse = ChatbotResponse.builder().response("hello").build();
            when(chatbotService.chat(any())).thenReturn(mockResponse);
            ChatbotRequest request = ChatbotRequest.builder().question("hi").build();

            // Act
            ResponseEntity<ApiResponse<ChatbotResponse>> response = controller.chat(request);

            // Assert
            ArgumentCaptor<ChatbotRequest> captor = ArgumentCaptor.forClass(ChatbotRequest.class);
            verify(chatbotService).chat(captor.capture());
            assertThat(captor.getValue().getUserId()).isEqualTo(1L);
            assertThat(captor.getValue().getQuestion()).isEqualTo("hi");
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getData().getResponse()).isEqualTo("hello");
        }

        @Test
        @DisplayName("空 sessionId 转人工时自动生成会话 ID")
        void escalateGeneratesSessionId() {
            // Arrange
            ChatbotResponse mockResponse = ChatbotResponse.builder().response("transfer").build();
            when(chatbotService.escalateToHuman(any(), any(), any())).thenReturn(mockResponse);

            // Act
            ResponseEntity<ApiResponse<ChatbotResponse>> response =
                    controller.escalateToHuman(Map.of("reason", "need human"));

            // Assert
            ArgumentCaptor<String> sessionCaptor = ArgumentCaptor.forClass(String.class);
            verify(chatbotService).escalateToHuman(any(), sessionCaptor.capture(), any());
            assertThat(sessionCaptor.getValue()).isNotBlank();
            assertThat(response.getBody().getMessage()).isEqualTo("已为您转接人工客服");
        }
    }

    @Nested
    @DisplayName("意图与反馈接口")
    class IntentAndFeedbackTests {

        @Test
        @DisplayName("空问题检测意图返回 HTTP 200 与业务码 400")
        void detectIntentEmptyQuestion() {
            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response =
                    controller.detectIntent(Map.of("question", "   "));

            // Assert
            assertThat(response.getStatusCode().value()).isEqualTo(200);
            assertThat(response.getBody().getCode()).isEqualTo(400);
            assertThat(response.getBody().getMessage()).isEqualTo("问题不能为空");
        }

        @Test
        @DisplayName("有效问题检测意图返回意图与问题")
        void detectIntentValidQuestion() {
            // Arrange
            when(chatbotService.detectIntent("怎么退款")).thenReturn("REFUND");

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response =
                    controller.detectIntent(Map.of("question", "怎么退款"));

            // Assert
            assertThat(response.getBody().getCode()).isEqualTo(200);
            assertThat(response.getBody().getData().get("intent")).isEqualTo("REFUND");
            assertThat(response.getBody().getData().get("question")).isEqualTo("怎么退款");
        }

        @Test
        @DisplayName("提交反馈调用服务并返回固定成功数据")
        void submitFeedbackCallsService() {
            // Act
            ResponseEntity<ApiResponse<Boolean>> response =
                    controller.submitFeedback(Map.of("logId", 3, "feedback", "ok", "rating", 5));

            // Assert
            verify(chatbotService).saveFeedback(3L, "ok", 5);
            assertThat(response.getBody().getMessage()).isEqualTo("感谢您的反馈");
            assertThat(response.getBody().getData()).isTrue();
        }
    }

    @Nested
    @DisplayName("统计与建议接口")
    class StatsTests {

        @Test
        @DisplayName("对话统计按日志计算总数、转人工数、意图分布和平均评分")
        void statsAggregatesLogs() {
            // Arrange
            when(chatbotService.getChatHistory(1L, null)).thenReturn(List.of(
                    log("REFUND", true, 5),
                    log("REFUND", false, 3),
                    log("TICKET", false, null)
            ));

            // Act
            ResponseEntity<ApiResponse<Map<String, Object>>> response = controller.getChatStats();

            // Assert
            Map<String, Object> stats = response.getBody().getData();
            assertThat(stats.get("totalConversations")).isEqualTo(3);
            assertThat(stats.get("escalatedCount")).isEqualTo(1L);
            Map<String, Object> distribution = (Map<String, Object>) stats.get("intentDistribution");
            assertThat(distribution).containsEntry("REFUND", 2L);
            assertThat(stats.get("averageRating")).isEqualTo(4.0);
        }

        @Test
        @DisplayName("无评分记录时平均评分为 0.0")
        void statsAverageZeroWithoutRatings() {
            // Arrange
            when(chatbotService.getChatHistory(1L, null)).thenReturn(List.of());

            // Act
            Map<String, Object> stats = controller.getChatStats().getBody().getData();

            // Assert
            assertThat(stats.get("totalConversations")).isEqualTo(0);
            assertThat(stats.get("averageRating")).isEqualTo(0.0);
        }

        @Test
        @DisplayName("意图建议返回服务层列表")
        void suggestionsReturnsList() {
            // Arrange
            when(chatbotService.getIntentSuggestions("hi")).thenReturn(List.of("如何退款"));

            // Act
            ResponseEntity<ApiResponse<List<String>>> response = controller.getSuggestions("hi");

            // Assert
            assertThat(response.getBody().getData()).containsExactly("如何退款");
            verify(chatbotService).getIntentSuggestions("hi");
        }
    }
}
