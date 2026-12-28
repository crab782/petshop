package com.petshop.event;

import com.petshop.entity.api.WebhookEvent;
import com.petshop.service.api.WebhookEventService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Duration;
import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("WebhookRetryService 单元测试")
class WebhookRetryServiceTest {

    @Mock
    private WebhookEventService webhookEventService;

    @Mock
    private WebhookPushService webhookPushService;

    private WebhookRetryService retryService;

    @BeforeEach
    void setUp() {
        retryService = new WebhookRetryService(webhookEventService, webhookPushService);
    }

    private WebhookEvent event(Integer id, String status, Integer retryCount, Integer maxRetries) {
        return new WebhookEvent()
                .setId(id)
                .setStatus(status)
                .setRetryCount(retryCount)
                .setMaxRetries(maxRetries);
    }

    @Nested
    @DisplayName("手动重试")
    class ManualRetryTests {

        @Test
        @DisplayName("事件不存在时返回 false 且不推送")
        void missingEventReturnsFalse() {
            // Arrange
            when(webhookEventService.getEventById(99)).thenReturn(null);

            // Act
            boolean result = retryService.manualRetry(99);

            // Assert
            assertThat(result).isFalse();
            verifyNoInteractions(webhookPushService);
        }

        @Test
        @DisplayName("事件已成功时直接返回 true 且不推送")
        void successEventReturnsTrueWithoutPush() {
            // Arrange
            when(webhookEventService.getEventById(1)).thenReturn(event(1, "success", 3, 5));

            // Act
            boolean result = retryService.manualRetry(1);

            // Assert
            assertThat(result).isTrue();
            verifyNoInteractions(webhookPushService);
        }

        @Test
        @DisplayName("失败事件重置重试次数后同步推送并返回推送结果")
        void failedEventResetsRetryCountAndPushes() {
            // Arrange
            WebhookEvent failed = event(1, "failed", 4, 5);
            when(webhookEventService.getEventById(1)).thenReturn(failed);
            when(webhookPushService.pushSync(failed)).thenReturn(true);

            // Act
            boolean result = retryService.manualRetry(1);

            // Assert
            assertThat(result).isTrue();
            assertThat(failed.getRetryCount()).isZero();
            verify(webhookPushService).pushSync(failed);
        }

        @Test
        @DisplayName("失败事件推送失败时返回 false")
        void failedEventPushFailureReturnsFalse() {
            // Arrange
            WebhookEvent failed = event(1, "failed", 2, 5);
            when(webhookEventService.getEventById(1)).thenReturn(failed);
            when(webhookPushService.pushSync(failed)).thenReturn(false);

            // Act
            boolean result = retryService.manualRetry(1);

            // Assert
            assertThat(result).isFalse();
            verify(webhookPushService).pushSync(failed);
        }
    }

    @Nested
    @DisplayName("指数退避与重试判断")
    class BackoffTests {

        @Test
        @DisplayName("重试次数 0 时下次重试时间约为 1 秒后")
        void firstRetryDelayIsAboutOneSecond() {
            // Arrange
            LocalDateTime before = LocalDateTime.now();

            // Act
            LocalDateTime next = retryService.calculateNextRetryTime(0);
            LocalDateTime after = LocalDateTime.now();

            // Assert
            assertThat(next).isAfterOrEqualTo(before.plusNanos(950_000_000));
            assertThat(next).isBeforeOrEqualTo(after.plusNanos(1_050_000_000));
        }

        @Test
        @DisplayName("重试次数较大时延迟上限为 60 秒")
        void retryDelayIsCappedAtSixtySeconds() {
            // Arrange
            LocalDateTime before = LocalDateTime.now();

            // Act
            LocalDateTime next = retryService.calculateNextRetryTime(10);
            LocalDateTime after = LocalDateTime.now();

            // Assert
            assertThat(Duration.between(before, next).toMillis()).isBetween(59_000L, 61_000L);
            assertThat(next).isBeforeOrEqualTo(after.plusSeconds(61));
        }

        @Test
        @DisplayName("canRetry 在空事件、成功状态或达到最大次数时返回 false")
        void canRetryRules() {
            // Arrange & Act & Assert
            assertThat(retryService.canRetry(null)).isFalse();
            assertThat(retryService.canRetry(event(1, "success", 0, 5))).isFalse();
            assertThat(retryService.canRetry(event(2, "failed", 5, 5))).isFalse();
            assertThat(retryService.canRetry(event(3, "failed", 4, 5))).isTrue();
        }
    }

    @Nested
    @DisplayName("带退避的异步重试")
    class RetryWithBackoffTests {

        @Test
        @DisplayName("推送成功时不抛出异常")
        void pushSuccessDoesNotThrow() {
            // Arrange
            WebhookEvent failed = event(1, "failed", 1, 5);
            when(webhookPushService.pushSync(failed)).thenReturn(true);

            // Act & Assert
            retryService.retryWithBackoff(failed);
            verify(webhookPushService).pushSync(failed);
        }

        @Test
        @DisplayName("推送失败时抛出 RuntimeException 以触发重试")
        void pushFailureThrowsRuntimeException() {
            // Arrange
            WebhookEvent failed = event(1, "failed", 1, 5);
            when(webhookPushService.pushSync(failed)).thenReturn(false);

            // Act & Assert
            assertThatThrownBy(() -> retryService.retryWithBackoff(failed))
                    .isInstanceOf(RuntimeException.class)
                    .hasMessage("Webhook 推送失败");
        }
    }
}
