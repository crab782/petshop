package com.petshop.listener;

import com.petshop.entity.CrmCustomer;
import com.petshop.entity.CrmMember;
import com.petshop.event.OrderCompletionEvent;
import com.petshop.event.PaymentSuccessEvent;
import com.petshop.service.CrmCustomerService;
import com.petshop.service.CrmMemberService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("OrderCompletionListener 单元测试")
class OrderCompletionListenerTest {

    @Mock
    private CrmCustomerService crmCustomerService;

    @Mock
    private CrmMemberService crmMemberService;

    private OrderCompletionListener listener;

    @BeforeEach
    void setUp() {
        listener = new OrderCompletionListener();
        ReflectionTestUtils.setField(listener, "crmCustomerService", crmCustomerService);
        ReflectionTestUtils.setField(listener, "crmMemberService", crmMemberService);
    }

    private OrderCompletionEvent orderEvent(Integer userId, String orderType) {
        return new OrderCompletionEvent(
                new Object(), 1, userId, 3, orderType, new BigDecimal("100.00"), "NO-1");
    }

    private CrmMember member() {
        CrmMember member = new CrmMember();
        member.setId(20);
        return member;
    }

    @Nested
    @DisplayName("订单完成事件")
    class OrderCompletionTests {

        @Test
        @DisplayName("已有客户时累计消费并按线上来源更新客户")
        void existingCustomerConsumptionUpdated() {
            // Arrange
            CrmCustomer customer = new CrmCustomer();
            customer.setId(10);
            customer.setSource("到店");
            when(crmCustomerService.getCustomerByUserId(2)).thenReturn(customer);
            when(crmMemberService.getMemberByUserId(2)).thenReturn(member());

            // Act
            listener.handleOrderCompletion(orderEvent(2, "online"));

            // Assert
            verify(crmCustomerService).updateCustomerConsumption(10, new BigDecimal("100.00"));
            assertThat(customer.getSource()).isEqualTo("线上");
            verify(crmCustomerService).saveOrUpdateCustomer(customer);
            verify(crmMemberService).calculateAndAddPoints(20, new BigDecimal("100.00"));
        }

        @Test
        @DisplayName("客户不存在时创建新客户并累计消费")
        void missingCustomerIsCreated() {
            // Arrange
            CrmCustomer created = new CrmCustomer();
            created.setId(11);
            when(crmCustomerService.getCustomerByUserId(2)).thenReturn(null);
            when(crmCustomerService.createCrmCustomer(any(CrmCustomer.class))).thenReturn(created);
            when(crmMemberService.getMemberByUserId(2)).thenReturn(null);
            ArgumentCaptor<CrmCustomer> captor = ArgumentCaptor.forClass(CrmCustomer.class);

            // Act
            listener.handleOrderCompletion(orderEvent(2, "online"));

            // Assert
            verify(crmCustomerService).createCrmCustomer(captor.capture());
            CrmCustomer newCustomer = captor.getValue();
            assertThat(newCustomer.getUserId()).isEqualTo(2);
            assertThat(newCustomer.getStatus()).isEqualTo("active");
            assertThat(newCustomer.getLevel()).isEqualTo("normal");
            assertThat(newCustomer.getTotalConsumption()).isEqualByComparingTo("0");
            assertThat(newCustomer.getConsumptionCount()).isZero();
            assertThat(newCustomer.getPoints()).isZero();
            assertThat(newCustomer.getJoinDate()).isEqualTo(LocalDate.now());
            assertThat(newCustomer.getSource()).isEqualTo("线上");
            verify(crmCustomerService).updateCustomerConsumption(11, new BigDecimal("100.00"));
            verify(crmMemberService, never()).calculateAndAddPoints(any(), any());
        }

        @Test
        @DisplayName("用户 ID 为空时跳过全部客户与会员处理")
        void nullUserIdSkipsProcessing() {
            // Act
            listener.handleOrderCompletion(orderEvent(null, "online"));

            // Assert
            verifyNoInteractions(crmCustomerService);
            verifyNoInteractions(crmMemberService);
        }

        @Test
        @DisplayName("客户查询异常时不向外传播且仍尝试更新会员积分")
        void customerExceptionDoesNotPropagate() {
            // Arrange
            when(crmCustomerService.getCustomerByUserId(2)).thenThrow(new RuntimeException("查询失败"));
            when(crmMemberService.getMemberByUserId(2)).thenReturn(member());

            // Act
            listener.handleOrderCompletion(orderEvent(2, "offline"));

            // Assert
            verify(crmMemberService).calculateAndAddPoints(20, new BigDecimal("100.00"));
        }
    }

    @Nested
    @DisplayName("支付成功事件")
    class PaymentSuccessTests {

        @Test
        @DisplayName("支付成功时为会员累计积分")
        void paymentSuccessAddsMemberPoints() {
            // Arrange
            when(crmMemberService.getMemberByUserId(2)).thenReturn(member());
            PaymentSuccessEvent event = new PaymentSuccessEvent(
                    new Object(), 1, 2, 3, "online", new BigDecimal("50.00"), "TX-1");

            // Act
            listener.handlePaymentSuccess(event);

            // Assert
            verify(crmMemberService).calculateAndAddPoints(20, new BigDecimal("50.00"));
        }

        @Test
        @DisplayName("用户不是会员时跳过积分更新")
        void nonMemberSkipsPoints() {
            // Arrange
            when(crmMemberService.getMemberByUserId(2)).thenReturn(null);
            PaymentSuccessEvent event = new PaymentSuccessEvent(
                    new Object(), 1, 2, 3, "online", new BigDecimal("50.00"), "TX-1");

            // Act
            listener.handlePaymentSuccess(event);

            // Assert
            verify(crmMemberService, never()).calculateAndAddPoints(any(), any());
        }
    }
}
