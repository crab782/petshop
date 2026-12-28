package com.petshop.controller;

import com.petshop.controller.api.EscrowController;
import com.petshop.dto.ApiResponse;
import com.petshop.orderhub.entity.EscrowAccount;
import com.petshop.orderhub.entity.EscrowTransaction;
import com.petshop.orderhub.service.EscrowAccountService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("EscrowController 单元测试")
class EscrowControllerTest {

    @Mock
    private EscrowAccountService escrowAccountService;

    private EscrowController controller;

    @BeforeEach
    void setUp() {
        controller = new EscrowController(escrowAccountService);
    }

    private UserDetails principal(String username) {
        return User.withUsername(username).password("p").roles("USER").build();
    }

    private EscrowAccount account(Integer id, String balance, String frozenBalance) {
        EscrowAccount account = new EscrowAccount();
        account.setId(id);
        account.setUserId(1);
        account.setAccountType("USER");
        account.setBalance(new BigDecimal(balance));
        account.setFrozenBalance(new BigDecimal(frozenBalance));
        account.setStatus("ACTIVE");
        return account;
    }

    @Nested
    @DisplayName("托管账户查询接口")
    class AccountTests {

        @Test
        @DisplayName("账户已存在时返回账户且不创建新账户")
        void existingAccountReturned() {
            // Arrange
            when(escrowAccountService.getUserAccount(1)).thenReturn(account(10, "100.00", "20.00"));

            // Act
            ApiResponse<EscrowAccount> response = controller.getAccount(principal("1"));

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().getId()).isEqualTo(10);
            assertThat(response.getData().getBalance()).isEqualByComparingTo("100.00");
            verify(escrowAccountService).getUserAccount(1);
            verify(escrowAccountService, org.mockito.Mockito.never()).createAccount(any(), any(), any());
        }

        @Test
        @DisplayName("账户不存在时自动创建 USER 类型账户并返回")
        void missingAccountCreated() {
            // Arrange
            when(escrowAccountService.getUserAccount(1)).thenReturn(null);
            when(escrowAccountService.createAccount(1, null, "USER"))
                    .thenReturn(account(11, "0.00", "0.00"));

            // Act
            ApiResponse<EscrowAccount> response = controller.getAccount(principal("1"));

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().getId()).isEqualTo(11);
            verify(escrowAccountService).createAccount(1, null, "USER");
        }

        @Test
        @DisplayName("非数字用户名解析 Integer 抛出 NumberFormatException")
        void nonNumericUsernameThrows() {
            assertThatThrownBy(() -> controller.getAccount(principal("admin")))
                    .isInstanceOf(NumberFormatException.class)
                    .hasMessageContaining("For input string: \"admin\"");
            verifyNoInteractions(escrowAccountService);
        }
    }

    @Nested
    @DisplayName("交易历史接口")
    class TransactionTests {

        @Test
        @DisplayName("账户不存在时返回空分页并保留请求页码与大小")
        void missingAccountReturnsEmptyPage() {
            // Arrange
            when(escrowAccountService.getUserAccount(1)).thenReturn(null);

            // Act
            ApiResponse<Page<EscrowTransaction>> response =
                    controller.getTransactionHistory(principal("1"), null, null, null, 2, 5);

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().getContent()).isEmpty();
            assertThat(response.getData().getTotalElements()).isZero();
            assertThat(response.getData().getPageable().getPageNumber()).isEqualTo(2);
            assertThat(response.getData().getPageable().getPageSize()).isEqualTo(5);
            verify(escrowAccountService).getUserAccount(1);
        }

        @Test
        @DisplayName("账户存在时按 createdAt 倒序与筛选参数委托服务查询")
        void existingAccountDelegatesWithSortAndFilters() {
            // Arrange
            LocalDateTime start = LocalDateTime.of(2026, 1, 1, 0, 0);
            LocalDateTime end = LocalDateTime.of(2026, 12, 31, 23, 59);
            EscrowTransaction tx = new EscrowTransaction();
            tx.setId(7);
            tx.setTransactionType("TRANSFER_IN");
            Page<EscrowTransaction> page = new PageImpl<>(List.of(tx));
            when(escrowAccountService.getUserAccount(1)).thenReturn(account(10, "100.00", "20.00"));
            when(escrowAccountService.getTransactionHistory(
                    eq(10), eq(start), eq(end), eq("TRANSFER_IN"), any(Pageable.class))).thenReturn(page);

            // Act
            ApiResponse<Page<EscrowTransaction>> response =
                    controller.getTransactionHistory(principal("1"), start, end, "TRANSFER_IN", 0, 20);

            // Assert
            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().getContent()).hasSize(1);
            assertThat(response.getData().getContent().get(0).getId()).isEqualTo(7);
            ArgumentCaptor<Pageable> captor = ArgumentCaptor.forClass(Pageable.class);
            verify(escrowAccountService).getTransactionHistory(
                    eq(10), eq(start), eq(end), eq("TRANSFER_IN"), captor.capture());
            Pageable pageable = captor.getValue();
            assertThat(pageable.getPageNumber()).isZero();
            assertThat(pageable.getPageSize()).isEqualTo(20);
            assertThat(pageable.getSort().getOrderFor("createdAt")).isNotNull();
            assertThat(pageable.getSort().getOrderFor("createdAt").getDirection())
                    .isEqualTo(Sort.Direction.DESC);
        }

        @Test
        @DisplayName("非数字用户名解析 Integer 抛出 NumberFormatException")
        void nonNumericUsernameThrows() {
            assertThatThrownBy(() -> controller.getTransactionHistory(
                    principal("13912340001"), null, null, "TRANSFER_IN", 0, 20))
                    .isInstanceOf(NumberFormatException.class)
                    .hasMessageContaining("For input string: \"13912340001\"");
            verifyNoInteractions(escrowAccountService);
        }
    }

    @Nested
    @DisplayName("订单确认动作接口")
    class ActionTests {

        @Test
        @DisplayName("确认收货成功返回 success=true 与成功消息")
        void confirmReceiptSuccess() {
            when(escrowAccountService.confirmReceipt(33, 1)).thenReturn(true);

            ApiResponse<Map<String, Object>> response = controller.confirmReceipt(33, principal("1"));

            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().get("success")).isEqualTo(true);
            assertThat(response.getData().get("message")).isEqualTo("确认收货成功");
            verify(escrowAccountService).confirmReceipt(33, 1);
        }

        @Test
        @DisplayName("确认收货失败返回 code=500 与失败消息")
        void confirmReceiptFailure() {
            when(escrowAccountService.confirmReceipt(33, 1)).thenReturn(false);

            ApiResponse<Map<String, Object>> response = controller.confirmReceipt(33, principal("1"));

            assertThat(response.getCode()).isEqualTo(500);
            assertThat(response.getMessage()).isEqualTo("确认收货失败");
            assertThat(response.getData()).isNull();
            assertThat(response.isSuccess()).isFalse();
        }

        @Test
        @DisplayName("确认服务完成成功返回成功消息与数据")
        void confirmServiceCompletionSuccess() {
            when(escrowAccountService.confirmServiceCompletion(44, 2)).thenReturn(true);

            ApiResponse<Map<String, Object>> response =
                    controller.confirmServiceCompletion(44, principal("2"));

            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().get("success")).isEqualTo(true);
            assertThat(response.getData().get("message")).isEqualTo("确认服务完成成功");
            verify(escrowAccountService).confirmServiceCompletion(44, 2);
        }

        @Test
        @DisplayName("确认服务完成失败返回 500 失败信封")
        void confirmServiceCompletionFailure() {
            when(escrowAccountService.confirmServiceCompletion(44, 2)).thenReturn(false);

            ApiResponse<Map<String, Object>> response =
                    controller.confirmServiceCompletion(44, principal("2"));

            assertThat(response.getCode()).isEqualTo(500);
            assertThat(response.getMessage()).isEqualTo("确认服务完成失败");
            assertThat(response.getData()).isNull();
        }

        @Test
        @DisplayName("商家确认发货成功返回成功消息，透传商家 ID")
        void confirmDeliverySuccess() {
            when(escrowAccountService.confirmDelivery(55, 9)).thenReturn(true);

            ApiResponse<Map<String, Object>> response = controller.confirmDelivery(55, principal("9"));

            assertThat(response.getCode()).isEqualTo(200);
            assertThat(response.getData().get("success")).isEqualTo(true);
            assertThat(response.getData().get("message")).isEqualTo("确认发货成功");
            verify(escrowAccountService).confirmDelivery(55, 9);
        }

        @Test
        @DisplayName("商家确认发货失败返回 500 失败信封")
        void confirmDeliveryFailure() {
            when(escrowAccountService.confirmDelivery(55, 9)).thenReturn(false);

            ApiResponse<Map<String, Object>> response = controller.confirmDelivery(55, principal("9"));

            assertThat(response.getCode()).isEqualTo(500);
            assertThat(response.getMessage()).isEqualTo("确认发货失败");
            assertThat(response.getData()).isNull();
        }

        @Test
        @DisplayName("三个动作接口对非数字用户名均抛出 NumberFormatException 且不调用服务")
        void nonNumericUsernameThrowsForAllActions() {
            UserDetails admin = principal("admin");

            assertThatThrownBy(() -> controller.confirmReceipt(1, admin))
                    .isInstanceOf(NumberFormatException.class);
            assertThatThrownBy(() -> controller.confirmServiceCompletion(1, admin))
                    .isInstanceOf(NumberFormatException.class);
            assertThatThrownBy(() -> controller.confirmDelivery(1, admin))
                    .isInstanceOf(NumberFormatException.class);
            verifyNoInteractions(escrowAccountService);
        }
    }

    @Nested
    @DisplayName("账户余额统计接口")
    class StatsTests {

        @Test
        @DisplayName("账户不存在时返回三项零余额统计")
        void missingAccountReturnsZeroStats() {
            when(escrowAccountService.getUserAccount(1)).thenReturn(null);

            ApiResponse<Map<String, Object>> response = controller.getAccountStats(principal("1"));

            assertThat(response.getCode()).isEqualTo(200);
            assertThat((BigDecimal) response.getData().get("balance")).isEqualByComparingTo("0");
            assertThat((BigDecimal) response.getData().get("frozenBalance")).isEqualByComparingTo("0");
            assertThat((BigDecimal) response.getData().get("availableBalance")).isEqualByComparingTo("0");
        }

        @Test
        @DisplayName("账户存在时返回余额、冻结余额与可用余额差值")
        void existingAccountComputesAvailableBalance() {
            when(escrowAccountService.getUserAccount(1))
                    .thenReturn(account(10, "100.00", "30.00"));

            ApiResponse<Map<String, Object>> response = controller.getAccountStats(principal("1"));

            assertThat(response.getCode()).isEqualTo(200);
            assertThat((BigDecimal) response.getData().get("balance")).isEqualByComparingTo("100.00");
            assertThat((BigDecimal) response.getData().get("frozenBalance")).isEqualByComparingTo("30.00");
            assertThat((BigDecimal) response.getData().get("availableBalance")).isEqualByComparingTo("70.00");
        }

        @Test
        @DisplayName("非数字用户名解析 Integer 抛出 NumberFormatException")
        void nonNumericUsernameThrows() {
            assertThatThrownBy(() -> controller.getAccountStats(principal("admin")))
                    .isInstanceOf(NumberFormatException.class)
                    .hasMessageContaining("For input string: \"admin\"");
            verifyNoInteractions(escrowAccountService);
        }
    }
}
