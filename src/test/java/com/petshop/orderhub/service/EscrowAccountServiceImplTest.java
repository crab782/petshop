package com.petshop.orderhub.service;

import com.petshop.exception.BusinessException;
import com.petshop.orderhub.entity.EscrowAccount;
import com.petshop.orderhub.entity.EscrowTransaction;
import com.petshop.orderhub.mapper.EscrowAccountMapper;
import com.petshop.orderhub.mapper.EscrowTransactionMapper;
import com.petshop.orderhub.service.impl.EscrowAccountServiceImpl;
import com.petshop.service.ProductOrderService;
import com.petshop.service.pms.PmsAppointmentService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("EscrowAccountServiceImpl 单元测试")
class EscrowAccountServiceImplTest {

    @Mock
    private EscrowAccountMapper escrowAccountMapper;

    @Mock
    private EscrowTransactionMapper escrowTransactionMapper;

    @Mock
    private ProductOrderService productOrderService;

    @Mock
    private PmsAppointmentService appointmentService;

    private EscrowAccountServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new EscrowAccountServiceImpl(escrowAccountMapper, escrowTransactionMapper);
        ReflectionTestUtils.setField(service, "productOrderService", productOrderService);
        ReflectionTestUtils.setField(service, "appointmentService", appointmentService);
    }

    private EscrowAccount account(Integer id, String userId, String merchantId,
                                  String balance, String frozenBalance) {
        EscrowAccount account = new EscrowAccount();
        account.setId(id);
        account.setUserId(userId == null ? null : Integer.valueOf(userId));
        account.setMerchantId(merchantId == null ? null : Integer.valueOf(merchantId));
        account.setAccountType(merchantId == null ? "USER" : "MERCHANT");
        account.setBalance(new BigDecimal(balance));
        account.setFrozenBalance(new BigDecimal(frozenBalance));
        account.setStatus("ACTIVE");
        return account;
    }

    private EscrowTransaction transaction(Integer id, String type, String amount) {
        EscrowTransaction tx = new EscrowTransaction();
        tx.setId(id);
        tx.setAccountId(10);
        tx.setTransactionType(type);
        tx.setAmount(new BigDecimal(amount));
        return tx;
    }

    @Nested
    @DisplayName("账户创建与查询")
    class AccountTests {

        @Test
        @DisplayName("创建账户时若已存在则直接返回原账户且不插入")
        void createAccountReturnsExisting() {
            EscrowAccount existing = account(5, "1", null, "10.00", "0.00");
            when(escrowAccountMapper.selectByUserId(1)).thenReturn(existing);

            EscrowAccount result = service.createAccount(1, null, "USER");

            assertThat(result).isSameAs(existing);
            verify(escrowAccountMapper, never()).insert(any());
        }

        @Test
        @DisplayName("创建账户时初始化零余额、零冻结与 ACTIVE 状态并回填 ID")
        void createAccountInsertsDefaults() {
            when(escrowAccountMapper.selectByUserId(1)).thenReturn(null);
            when(escrowAccountMapper.insert(any(EscrowAccount.class))).thenAnswer(invocation -> {
                EscrowAccount inserted = invocation.getArgument(0);
                inserted.setId(99);
                return 1;
            });

            EscrowAccount result = service.createAccount(1, null, "USER");

            ArgumentCaptor<EscrowAccount> captor = ArgumentCaptor.forClass(EscrowAccount.class);
            verify(escrowAccountMapper).insert(captor.capture());
            EscrowAccount inserted = captor.getValue();
            assertThat(inserted.getUserId()).isEqualTo(1);
            assertThat(inserted.getMerchantId()).isNull();
            assertThat(inserted.getAccountType()).isEqualTo("USER");
            assertThat(inserted.getBalance()).isEqualByComparingTo("0");
            assertThat(inserted.getFrozenBalance()).isEqualByComparingTo("0");
            assertThat(inserted.getStatus()).isEqualTo("ACTIVE");
            assertThat(result.getId()).isEqualTo(99);
        }

        @Test
        @DisplayName("getAccount 优先按 userId 查询，其次按 merchantId，均为空返回 null")
        void getAccountSelectsByIdentity() {
            EscrowAccount userAccount = account(1, "2", null, "0", "0");
            EscrowAccount merchantAccount = account(2, null, "3", "0", "0");
            when(escrowAccountMapper.selectByUserId(2)).thenReturn(userAccount);
            when(escrowAccountMapper.selectByMerchantId(3)).thenReturn(merchantAccount);

            assertThat(service.getAccount(2, 3)).isSameAs(userAccount);
            assertThat(service.getAccount(null, 3)).isSameAs(merchantAccount);
            assertThat(service.getAccount(null, null)).isNull();
            verify(escrowAccountMapper).selectByUserId(2);
            verify(escrowAccountMapper).selectByMerchantId(3);
        }

        @Test
        @DisplayName("getUserAccount 与 getMerchantAccount 分别委托对应 Mapper 方法")
        void userAndMerchantAccountDelegates() {
            EscrowAccount userAccount = account(1, "2", null, "0", "0");
            EscrowAccount merchantAccount = account(2, null, "3", "0", "0");
            when(escrowAccountMapper.selectByUserId(2)).thenReturn(userAccount);
            when(escrowAccountMapper.selectByMerchantId(3)).thenReturn(merchantAccount);

            assertThat(service.getUserAccount(2)).isSameAs(userAccount);
            assertThat(service.getMerchantAccount(3)).isSameAs(merchantAccount);
        }
    }

    @Nested
    @DisplayName("冻结与解冻")
    class FreezeTests {

        @Test
        @DisplayName("冻结金额非正数抛出业务异常且不访问数据库")
        void freezeRejectsNonPositiveAmount() {
            assertThatThrownBy(() -> service.freezeAmount(10, BigDecimal.ZERO, 1, "冻结"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessage("冻结金额必须大于 0");
            verifyNoInteractions(escrowAccountMapper, escrowTransactionMapper);
        }

        @Test
        @DisplayName("冻结时账户不存在抛出业务异常")
        void freezeMissingAccountThrows() {
            when(escrowAccountMapper.selectById(10)).thenReturn(null);

            assertThatThrownBy(() -> service.freezeAmount(10, BigDecimal.ONE, 1, "冻结"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessage("托管账户不存在");
        }

        @Test
        @DisplayName("冻结金额超过可用余额抛出业务异常")
        void freezeInsufficientAvailableBalanceThrows() {
            when(escrowAccountMapper.selectById(10))
                    .thenReturn(account(10, "1", null, "100.00", "20.00"));

            assertThatThrownBy(() -> service.freezeAmount(10, new BigDecimal("90.00"), 1, "冻结"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessage("可用余额不足");
            verify(escrowAccountMapper, never()).updateFrozenBalance(any(), any(), any());
        }

        @Test
        @DisplayName("冻结成功写入 FREEZE 流水并记录前后余额")
        void freezeSuccessWritesTransaction() {
            EscrowAccount before = account(10, "1", null, "100.00", "20.00");
            EscrowAccount after = account(10, "1", null, "100.00", "50.00");
            when(escrowAccountMapper.selectById(10)).thenReturn(before, after);
            when(escrowAccountMapper.updateFrozenBalance(10, new BigDecimal("30.00"), "FREEZE"))
                    .thenReturn(1);

            EscrowTransaction tx = service.freezeAmount(10, new BigDecimal("30.00"), 77, "订单冻结");

            assertThat(tx.getAccountId()).isEqualTo(10);
            assertThat(tx.getTransactionType()).isEqualTo("FREEZE");
            assertThat(tx.getAmount()).isEqualByComparingTo("30.00");
            assertThat(tx.getBalanceBefore()).isEqualByComparingTo("100.00");
            assertThat(tx.getBalanceAfter()).isEqualByComparingTo("100.00");
            assertThat(tx.getRelatedOrderId()).isEqualTo(77);
            assertThat(tx.getDescription()).isEqualTo("订单冻结");
            verify(escrowTransactionMapper).insert(tx);
        }

        @Test
        @DisplayName("解冻金额超过冻结余额抛出业务异常")
        void unfreezeInsufficientFrozenThrows() {
            when(escrowAccountMapper.selectById(10))
                    .thenReturn(account(10, "1", null, "100.00", "10.00"));

            assertThatThrownBy(() -> service.unfreezeAmount(10, new BigDecimal("20.00"), 1, "解冻"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessage("冻结余额不足");
        }

        @Test
        @DisplayName("解冻成功写入 UNFREEZE 流水")
        void unfreezeSuccessWritesTransaction() {
            EscrowAccount before = account(10, "1", null, "100.00", "30.00");
            EscrowAccount after = account(10, "1", null, "100.00", "10.00");
            when(escrowAccountMapper.selectById(10)).thenReturn(before, after);
            when(escrowAccountMapper.updateFrozenBalance(10, new BigDecimal("20.00"), "UNFREEZE"))
                    .thenReturn(1);

            EscrowTransaction tx = service.unfreezeAmount(10, new BigDecimal("20.00"), 88, "订单解冻");

            assertThat(tx.getTransactionType()).isEqualTo("UNFREEZE");
            assertThat(tx.getBalanceBefore()).isEqualByComparingTo("30.00");
            assertThat(tx.getBalanceAfter()).isEqualByComparingTo("10.00");
            assertThat(tx.getRelatedOrderId()).isEqualTo(88);
            verify(escrowTransactionMapper).insert(tx);
        }
    }

    @Nested
    @DisplayName("转入与转出")
    class TransferTests {

        @Test
        @DisplayName("转入成功增加余额并写入 TRANSFER_IN 流水")
        void transferInSuccess() {
            EscrowAccount before = account(10, "1", null, "100.00", "0.00");
            EscrowAccount after = account(10, "1", null, "150.00", "0.00");
            when(escrowAccountMapper.selectById(10)).thenReturn(before, after);
            when(escrowAccountMapper.updateBalance(10, new BigDecimal("50.00"), "ADD")).thenReturn(1);

            EscrowTransaction tx = service.transferIn(10, new BigDecimal("50.00"), 66, "入账");

            assertThat(tx.getTransactionType()).isEqualTo("TRANSFER_IN");
            assertThat(tx.getBalanceBefore()).isEqualByComparingTo("100.00");
            assertThat(tx.getBalanceAfter()).isEqualByComparingTo("150.00");
            verify(escrowTransactionMapper).insert(tx);
        }

        @Test
        @DisplayName("转入金额非正数抛出业务异常")
        void transferInRejectsNonPositive() {
            assertThatThrownBy(() -> service.transferIn(10, new BigDecimal("-1"), 1, "入账"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessage("转入金额必须大于 0");
            verifyNoInteractions(escrowAccountMapper, escrowTransactionMapper);
        }

        @Test
        @DisplayName("转出成功扣减余额并写入 TRANSFER_OUT 流水")
        void transferOutSuccess() {
            EscrowAccount before = account(10, "1", null, "150.00", "0.00");
            EscrowAccount after = account(10, "1", null, "50.00", "0.00");
            when(escrowAccountMapper.selectById(10)).thenReturn(before, after);
            when(escrowAccountMapper.updateBalance(10, new BigDecimal("100.00"), "SUBTRACT")).thenReturn(1);

            EscrowTransaction tx = service.transferOut(10, new BigDecimal("100.00"), 55, "出账");

            assertThat(tx.getTransactionType()).isEqualTo("TRANSFER_OUT");
            assertThat(tx.getBalanceBefore()).isEqualByComparingTo("150.00");
            assertThat(tx.getBalanceAfter()).isEqualByComparingTo("50.00");
            verify(escrowTransactionMapper).insert(tx);
        }

        @Test
        @DisplayName("转出更新影响行数为 0 时抛出业务异常")
        void transferOutNoRowsThrows() {
            when(escrowAccountMapper.selectById(10))
                    .thenReturn(account(10, "1", null, "10.00", "0.00"));
            when(escrowAccountMapper.updateBalance(10, new BigDecimal("100.00"), "SUBTRACT"))
                    .thenReturn(0);

            assertThatThrownBy(() -> service.transferOut(10, new BigDecimal("100.00"), 1, "出账"))
                    .isInstanceOf(BusinessException.class)
                    .hasMessage("转出资金失败");
            verify(escrowTransactionMapper, never()).insert(any());
        }
    }

    @Nested
    @DisplayName("交易历史分页")
    class HistoryTests {

        @Test
        @DisplayName("按页码切片返回交易记录并透传筛选参数")
        void historyPaginatesTransactions() {
            LocalDateTime start = LocalDateTime.of(2026, 1, 1, 0, 0);
            LocalDateTime end = LocalDateTime.of(2026, 12, 31, 23, 59);
            List<EscrowTransaction> all = List.of(
                    transaction(1, "TRANSFER_IN", "10"),
                    transaction(2, "FREEZE", "20"),
                    transaction(3, "UNFREEZE", "15"));
            when(escrowTransactionMapper.selectTransactionHistory(10, start, end, "TRANSFER_IN"))
                    .thenReturn(all);
            Pageable pageable = PageRequest.of(0, 2);

            Page<EscrowTransaction> page =
                    service.getTransactionHistory(10, start, end, "TRANSFER_IN", pageable);

            assertThat(page.getContent()).hasSize(2);
            assertThat(page.getContent().get(0).getId()).isEqualTo(1);
            assertThat(page.getTotalElements()).isEqualTo(3);
            verify(escrowTransactionMapper)
                    .selectTransactionHistory(10, start, end, "TRANSFER_IN");
        }

        @Test
        @DisplayName("偏移超过总数时当前实现返回全部内容且 PageImpl 将总数调整为偏移加内容数（已知缺陷）")
        void historyOffsetBeyondTotalReturnsAllContent() {
            List<EscrowTransaction> all = List.of(
                    transaction(1, "TRANSFER_IN", "10"),
                    transaction(2, "FREEZE", "20"));
            when(escrowTransactionMapper.selectTransactionHistory(10, null, null, null))
                    .thenReturn(all);
            Pageable pageable = PageRequest.of(5, 2);

            Page<EscrowTransaction> page = service.getTransactionHistory(10, null, null, null, pageable);

            assertThat(page.getTotalElements()).isEqualTo(12);
            assertThat(page.getContent()).hasSize(2);
        }
    }

    @Nested
    @DisplayName("订单确认动作（当前 Integer orderId 前缀判断缺陷）")
    class ActionTests {

        @Test
        @DisplayName("确认收货/服务完成/发货均因 orderId 前缀判断恒为 false 而返回 false")
        void confirmActionsAlwaysReturnFalseForIntegerOrderIds() {
            assertThat(service.confirmReceipt(1, 1)).isFalse();
            assertThat(service.confirmServiceCompletion(1, 1)).isFalse();
            assertThat(service.confirmDelivery(1, 9)).isFalse();

            verifyNoInteractions(productOrderService, appointmentService,
                    escrowAccountMapper, escrowTransactionMapper);
        }
    }
}
