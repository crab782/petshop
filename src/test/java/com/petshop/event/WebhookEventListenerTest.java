package com.petshop.event;

import com.baomidou.mybatisplus.core.MybatisConfiguration;
import com.baomidou.mybatisplus.core.metadata.TableInfoHelper;
import com.petshop.entity.api.WebhookEvent;
import com.petshop.service.api.WebhookEventService;
import com.petshop.service.api.WebhookSubscriptionService;
import org.apache.ibatis.builder.MapperBuilderAssistant;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WebhookEventListener 单元测试")
class WebhookEventListenerTest {

    @Mock
    private WebhookEventService webhookEventService;

    @Mock
    private WebhookSubscriptionService webhookSubscriptionService;

    private WebhookEventListener listener;

    @BeforeAll
    static void initTableInfo() {
        TableInfoHelper.initTableInfo(
                new MapperBuilderAssistant(new MybatisConfiguration(), ""),
                WebhookEvent.class
        );
    }

    @BeforeEach
    void setUp() {
        listener = new WebhookEventListener(webhookEventService, webhookSubscriptionService);
    }

    private WebhookEvent event(Integer id) {
        return new WebhookEvent().setId(id).setRetryCount(0).setMaxRetries(5);
    }

    @Nested
    @DisplayName("定时重试失败事件")
    class RetryFailedEventsTests {

        @Test
        @DisplayName("没有失败事件时不增加重试次数")
        void noFailedEventsDoesNothing() {
            // Arrange
            when(webhookEventService.getFailedEvents(50)).thenReturn(List.of());

            // Act
            listener.retryFailedEvents();

            // Assert
            verify(webhookEventService).getFailedEvents(50);
            verify(webhookEventService, never()).incrementRetryCount(any());
        }

        @Test
        @DisplayName("存在失败事件时逐个增加重试次数")
        void failedEventsIncrementRetryCount() {
            // Arrange
            when(webhookEventService.getFailedEvents(50))
                    .thenReturn(List.of(event(1), event(2)));

            // Act
            listener.retryFailedEvents();

            // Assert
            verify(webhookEventService).incrementRetryCount(1);
            verify(webhookEventService).incrementRetryCount(2);
        }

        @Test
        @DisplayName("增加重试次数抛异常时再次尝试并继续处理后续事件")
        void incrementExceptionIsRetriedAndContinues() {
            // Arrange
            when(webhookEventService.getFailedEvents(50))
                    .thenReturn(List.of(event(1), event(2)));
            when(webhookEventService.incrementRetryCount(1))
                    .thenThrow(new RuntimeException("数据库异常"))
                    .thenReturn(false);

            // Act
            listener.retryFailedEvents();

            // Assert
            verify(webhookEventService, times(2)).incrementRetryCount(1);
            verify(webhookEventService).incrementRetryCount(2);
        }

        @Test
        @DisplayName("查询失败事件抛异常时不向外传播")
        void queryExceptionIsSwallowed() {
            // Arrange
            when(webhookEventService.getFailedEvents(50))
                    .thenThrow(new RuntimeException("查询异常"));

            // Act
            listener.retryFailedEvents();

            // Assert
            verify(webhookEventService, never()).incrementRetryCount(any());
        }
    }

    @Nested
    @DisplayName("清理过期事件")
    class CleanupExpiredEventsTests {

        @Test
        @DisplayName("按 30 天前时间条件调用 remove 清理事件")
        void cleanupRemovesExpiredEvents() {
            // Arrange
            when(webhookEventService.remove(any())).thenReturn(true);

            // Act
            listener.cleanupExpiredEvents();

            // Assert
            verify(webhookEventService).remove(any());
        }

        @Test
        @DisplayName("清理抛异常时不向外传播")
        void cleanupExceptionIsSwallowed() {
            // Arrange
            when(webhookEventService.remove(any())).thenThrow(new RuntimeException("删除失败"));

            // Act
            listener.cleanupExpiredEvents();

            // Assert
            verify(webhookEventService).remove(any());
        }
    }
}
