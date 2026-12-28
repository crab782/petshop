package com.petshop.event;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.entity.api.WebhookSubscription;
import com.petshop.service.api.WebhookEventService;
import com.petshop.service.api.WebhookSubscriptionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WebhookPushService 单元测试")
class WebhookPushServiceTest {

    @Mock
    private RestTemplate restTemplate;

    @Mock
    private WebhookEventService webhookEventService;

    @Mock
    private WebhookSubscriptionService webhookSubscriptionService;

    private ObjectMapper objectMapper;
    private WebhookPushService pushService;

    @BeforeEach
    void setUp() {
        objectMapper = new ObjectMapper().findAndRegisterModules();
        pushService = new WebhookPushService(
                restTemplate,
                objectMapper,
                webhookEventService,
                webhookSubscriptionService
        );
    }

    private WebhookEvent event() {
        return new WebhookEvent()
                .setId(1)
                .setSubscriptionId(9)
                .setEventType("order.created")
                .setEventData("{\"orderId\":1}")
                .setCreatedAt(LocalDateTime.now());
    }

    private WebhookSubscription subscription(boolean enabled) {
        return new WebhookSubscription()
                .setId(9)
                .setCallbackUrl("http://localhost/callback")
                .setSecret("test-secret")
                .setEnabled(enabled)
                .setTimeoutSeconds(5);
    }

    private void stubPushResponse(ResponseEntity<String> response) {
        when(webhookSubscriptionService.getById(9)).thenReturn(subscription(true));
        when(restTemplate.exchange(
                eq("http://localhost/callback"),
                eq(HttpMethod.POST),
                any(HttpEntity.class),
                eq(String.class)
        )).thenReturn(response);
    }

    @Nested
    @DisplayName("同步推送")
    class PushSyncTests {

        @Test
        @DisplayName("订阅开启时发送 JSON 请求并返回 true")
        void enabledSubscriptionReturnsTrue() throws Exception {
            // Arrange
            stubPushResponse(ResponseEntity.ok("ok"));
            WebhookEvent event = event();
            ArgumentCaptor<HttpEntity> entityCaptor = ArgumentCaptor.forClass(HttpEntity.class);

            // Act
            boolean result = pushService.pushSync(event);

            // Assert
            assertThat(result).isTrue();
            verify(restTemplate).exchange(
                    eq("http://localhost/callback"),
                    eq(HttpMethod.POST),
                    entityCaptor.capture(),
                    eq(String.class)
            );
            HttpEntity<?> entity = entityCaptor.getValue();
            HttpHeaders headers = entity.getHeaders();
            assertThat(headers.getContentType()).isNotNull();
            assertThat(headers.getFirst("X-Webhook-Secret")).isEqualTo("test-secret");
            assertThat(headers.getFirst("X-Webhook-Signature")).isNotBlank();
            assertThat(headers.getFirst("User-Agent")).isEqualTo("Petshop-Webhook/1.0");
            Map<?, ?> payload = objectMapper.readValue((String) entity.getBody(), Map.class);
            assertThat(payload.get("eventId")).isEqualTo(1);
            assertThat(payload.get("eventType")).isEqualTo("order.created");
            assertThat(payload.get("subscriptionId")).isEqualTo(9);
        }

        @Test
        @DisplayName("订阅不存在时返回 false 且不发起 HTTP 请求")
        void missingSubscriptionReturnsFalse() {
            // Arrange
            when(webhookSubscriptionService.getById(9)).thenReturn(null);

            // Act
            boolean result = pushService.pushSync(event());

            // Assert
            assertThat(result).isFalse();
            verifyNoInteractions(restTemplate);
        }

        @Test
        @DisplayName("订阅禁用时返回 false 且不发起 HTTP 请求")
        void disabledSubscriptionReturnsFalse() {
            // Arrange
            when(webhookSubscriptionService.getById(9)).thenReturn(subscription(false));

            // Act
            boolean result = pushService.pushSync(event());

            // Assert
            assertThat(result).isFalse();
            verifyNoInteractions(restTemplate);
        }

        @Test
        @DisplayName("HTTP 非 2xx 响应时返回 false")
        void non2xxResponseReturnsFalse() {
            // Arrange
            stubPushResponse(ResponseEntity.status(500).body("error"));

            // Act
            boolean result = pushService.pushSync(event());

            // Assert
            assertThat(result).isFalse();
        }

        @Test
        @DisplayName("HTTP 调用抛异常时返回 false")
        void restTemplateExceptionReturnsFalse() {
            // Arrange
            when(webhookSubscriptionService.getById(9)).thenReturn(subscription(true));
            when(restTemplate.exchange(
                    eq("http://localhost/callback"),
                    eq(HttpMethod.POST),
                    any(HttpEntity.class),
                    eq(String.class)
            )).thenThrow(new RuntimeException("连接超时"));

            // Act
            boolean result = pushService.pushSync(event());

            // Assert
            assertThat(result).isFalse();
        }
    }

    @Nested
    @DisplayName("异步推送")
    class PushAsyncTests {

        @Test
        @DisplayName("推送成功时更新事件状态为 success")
        void successUpdatesEventStatus() {
            // Arrange
            stubPushResponse(ResponseEntity.ok("ok"));

            // Act
            pushService.pushAsync(event());

            // Assert
            verify(webhookEventService).updateEventStatus(1, "success", 200, "推送成功");
            verify(webhookEventService, never()).incrementRetryCount(1);
        }

        @Test
        @DisplayName("订阅禁用时不更新事件状态")
        void disabledSubscriptionDoesNotUpdateStatus() {
            // Arrange
            when(webhookSubscriptionService.getById(9)).thenReturn(subscription(false));

            // Act
            pushService.pushAsync(event());

            // Assert
            verifyNoInteractions(webhookEventService);
        }

        @Test
        @DisplayName("推送失败时增加重试次数")
        void failureIncrementsRetryCount() {
            // Arrange
            stubPushResponse(ResponseEntity.status(500).body("error"));

            // Act
            pushService.pushAsync(event());

            // Assert
            verify(webhookEventService).incrementRetryCount(1);
            verify(webhookEventService, never()).updateEventStatus(
                    any(), any(), any(), any());
        }

        @Test
        @DisplayName("HTTP 调用异常时增加重试次数")
        void exceptionIncrementsRetryCount() {
            // Arrange
            when(webhookSubscriptionService.getById(9)).thenReturn(subscription(true));
            when(restTemplate.exchange(
                    eq("http://localhost/callback"),
                    eq(HttpMethod.POST),
                    any(HttpEntity.class),
                    eq(String.class)
            )).thenThrow(new RuntimeException("连接超时"));

            // Act
            pushService.pushAsync(event());

            // Assert
            verify(webhookEventService).incrementRetryCount(1);
        }
    }
}
