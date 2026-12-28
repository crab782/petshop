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
import org.springframework.context.ApplicationEventPublisher;

import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WebhookEventPublisher 单元测试")
class WebhookEventPublisherTest {

    @Mock
    private ApplicationEventPublisher eventPublisher;

    @Mock
    private WebhookEventService webhookEventService;

    @Mock
    private WebhookSubscriptionService webhookSubscriptionService;

    private WebhookEventPublisher publisher;

    @BeforeEach
    void setUp() {
        publisher = new WebhookEventPublisher(
                eventPublisher,
                webhookEventService,
                webhookSubscriptionService,
                new ObjectMapper()
        );
    }

    private WebhookSubscription subscription(Integer id) {
        return new WebhookSubscription().setId(id).setEventType("order.created");
    }

    @Nested
    @DisplayName("发布事件")
    class PublishTests {

        @Test
        @DisplayName("publishEvent 通过 Spring 事件总线发布事件数据并填充时间戳")
        void publishEventPublishesWebhookEventData() {
            // Arrange
            ArgumentCaptor<Object> captor = ArgumentCaptor.forClass(Object.class);

            // Act
            publisher.publishEvent("order.created", Map.of("orderId", 1));

            // Assert
            verify(eventPublisher).publishEvent(captor.capture());
            assertThat(captor.getValue()).isInstanceOf(WebhookEventData.class);
            WebhookEventData data = (WebhookEventData) captor.getValue();
            assertThat(data.getEventType()).isEqualTo("order.created");
            assertThat(data.getEventData()).isEqualTo(Map.of("orderId", 1));
            assertThat(data.getTimestamp()).isNotNull();
        }

        @Test
        @DisplayName("publishEventSync 直接处理事件并为每个订阅创建 Webhook 事件")
        void publishEventSyncCreatesEventPerSubscription() {
            // Arrange
            when(webhookSubscriptionService.getSubscriptionsByEventType("order.created"))
                    .thenReturn(List.of(subscription(9), subscription(10)));
            when(webhookEventService.createEvent(eq(9), eq("order.created"), anyString()))
                    .thenReturn(new WebhookEvent().setId(1));
            when(webhookEventService.createEvent(eq(10), eq("order.created"), anyString()))
                    .thenReturn(new WebhookEvent().setId(2));

            // Act
            publisher.publishEventSync("order.created", Map.of("orderId", 1));

            // Assert
            verify(webhookEventService).createEvent(9, "order.created", "{\"orderId\":1}");
            verify(webhookEventService).createEvent(10, "order.created", "{\"orderId\":1}");
        }
    }

    @Nested
    @DisplayName("处理事件")
    class HandleEventTests {

        @Test
        @DisplayName("没有匹配订阅时不创建 Webhook 事件")
        void noSubscriptionsSkipsCreate() {
            // Arrange
            when(webhookSubscriptionService.getSubscriptionsByEventType("order.created"))
                    .thenReturn(List.of());
            WebhookEventData data = new WebhookEventData("order.created", Map.of("orderId", 1), null);

            // Act
            publisher.handleEvent(data);

            // Assert
            verifyNoInteractions(webhookEventService);
        }

        @Test
        @DisplayName("单个订阅创建事件失败时继续处理后续订阅")
        void createFailureContinuesRemainingSubscriptions() {
            // Arrange
            when(webhookSubscriptionService.getSubscriptionsByEventType("order.created"))
                    .thenReturn(List.of(subscription(9), subscription(10)));
            when(webhookEventService.createEvent(eq(9), eq("order.created"), anyString()))
                    .thenThrow(new RuntimeException("创建失败"));
            when(webhookEventService.createEvent(eq(10), eq("order.created"), anyString()))
                    .thenReturn(new WebhookEvent().setId(2));
            WebhookEventData data = new WebhookEventData("order.created", Map.of("orderId", 1), null);

            // Act
            publisher.handleEvent(data);

            // Assert
            verify(webhookEventService, times(1)).createEvent(eq(9), eq("order.created"), anyString());
            verify(webhookEventService, times(1)).createEvent(eq(10), eq("order.created"), anyString());
        }
    }
}
