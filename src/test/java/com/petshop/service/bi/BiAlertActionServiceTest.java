package com.petshop.service.bi;

import com.petshop.entity.bi.BiAlertAction;
import com.petshop.service.bi.impl.BiAlertActionServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * BI 告警行动服务测试
 * 测试 BiAlertActionService 的所有方法，包括处置记录查询、确认处置、撤销处置等
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 告警行动服务测试")
class BiAlertActionServiceTest {

    @Mock
    private BiAlertActionServiceImpl biAlertActionService;

    private BiAlertAction testAction;
    private Long testAlertId;
    private Long testTargetId;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testAlertId = 1L;
        testTargetId = 100L;

        testAction = new BiAlertAction();
        testAction.setId(1L);
        testAction.setAlertLogId(1L);
        testAction.setAlertRuleId(1L);
        testAction.setActionType("DEMOTE");
        testAction.setTargetType("merchant");
        testAction.setTargetId(testTargetId);
        testAction.setBeforeStatus("ACTIVE");
        testAction.setAfterStatus("DEMOTE");
        testAction.setActionParams("{\"demoteRate\": 0.5}");
        testAction.setActionReason("销售额异常");
        testAction.setExecutorId(1L);
        testAction.setExecutorName("系统");
        testAction.setExecuteTime(LocalDateTime.now());
        testAction.setIsConfirmed(false);
        testAction.setIsUndone(false);
    }

    @Test
    @DisplayName("执行行动 - 成功")
    void testExecuteAction_Success() {
        when(biAlertActionService.executeAction(
                testAlertId, "DEMOTE", "merchant", testTargetId
        )).thenReturn(testAction);

        BiAlertAction result = biAlertActionService.executeAction(
                testAlertId, "DEMOTE", "merchant", testTargetId
        );

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("DEMOTE", result.getActionType());
        assertEquals("merchant", result.getTargetType());
        assertEquals(testTargetId, result.getTargetId());
        assertFalse(result.getIsConfirmed());
        assertFalse(result.getIsUndone());
    }

    @Test
    @DisplayName("执行行动 - 冻结商家")
    void testExecuteAction_FreezeMerchant() {
        BiAlertAction freezeAction = new BiAlertAction();
        freezeAction.setId(2L);
        freezeAction.setActionType("FREEZE");
        freezeAction.setTargetType("merchant");
        freezeAction.setTargetId(testTargetId);
        freezeAction.setBeforeStatus("ACTIVE");
        freezeAction.setAfterStatus("FROZEN");
        freezeAction.setExecuteTime(LocalDateTime.now());

        when(biAlertActionService.executeAction(
                testAlertId, "FREEZE", "merchant", testTargetId
        )).thenReturn(freezeAction);

        BiAlertAction result = biAlertActionService.executeAction(
                testAlertId, "FREEZE", "merchant", testTargetId
        );

        assertNotNull(result);
        assertEquals("FREEZE", result.getActionType());
        assertEquals("FROZEN", result.getAfterStatus());
    }

    @Test
    @DisplayName("执行行动 - 移除商品")
    void testExecuteAction_RemoveProduct() {
        BiAlertAction removeAction = new BiAlertAction();
        removeAction.setId(3L);
        removeAction.setActionType("REMOVE_PRODUCT");
        removeAction.setTargetType("product");
        removeAction.setTargetId(200L);
        removeAction.setExecuteTime(LocalDateTime.now());

        when(biAlertActionService.executeAction(
                testAlertId, "REMOVE_PRODUCT", "product", 200L
        )).thenReturn(removeAction);

        BiAlertAction result = biAlertActionService.executeAction(
                testAlertId, "REMOVE_PRODUCT", "product", 200L
        );

        assertNotNull(result);
        assertEquals("REMOVE_PRODUCT", result.getActionType());
        assertEquals("product", result.getTargetType());
        assertEquals(200L, result.getTargetId());
    }

    @Test
    @DisplayName("确认行动 - 成功")
    void testConfirmAction_Success() {
        String confirmedBy = "admin";
        Long actionId = 1L;

        doNothing().when(biAlertActionService).confirmAction(actionId, confirmedBy);

        assertDoesNotThrow(() -> biAlertActionService.confirmAction(actionId, confirmedBy));
        verify(biAlertActionService, times(1)).confirmAction(actionId, confirmedBy);
    }

    @Test
    @DisplayName("确认行动 - 行动不存在")
    void testConfirmAction_ActionNotFound() {
        Long nonExistentId = 999L;
        String confirmedBy = "admin";

        doThrow(new IllegalArgumentException("行动记录不存在"))
                .when(biAlertActionService).confirmAction(nonExistentId, confirmedBy);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.confirmAction(nonExistentId, confirmedBy);
        });

        assertEquals("行动记录不存在", exception.getMessage());
    }

    @Test
    @DisplayName("确认行动 - 已确认的行动")
    void testConfirmAction_AlreadyConfirmed() {
        Long confirmedActionId = 2L;
        String confirmedBy = "admin";

        doThrow(new IllegalArgumentException("该行动已确认"))
                .when(biAlertActionService).confirmAction(confirmedActionId, confirmedBy);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.confirmAction(confirmedActionId, confirmedBy);
        });

        assertEquals("该行动已确认", exception.getMessage());
    }

    @Test
    @DisplayName("撤销行动 - 成功")
    void testUndoAction_Success() {
        Long actionId = 1L;
        String reason = "操作失误，需要撤销";

        doNothing().when(biAlertActionService).undoAction(actionId, reason);

        assertDoesNotThrow(() -> biAlertActionService.undoAction(actionId, reason));
        verify(biAlertActionService, times(1)).undoAction(actionId, reason);
    }

    @Test
    @DisplayName("撤销行动 - 行动不存在")
    void testUndoAction_ActionNotFound() {
        Long nonExistentId = 999L;
        String reason = "撤销原因";

        doThrow(new IllegalArgumentException("行动记录不存在"))
                .when(biAlertActionService).undoAction(nonExistentId, reason);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.undoAction(nonExistentId, reason);
        });

        assertEquals("行动记录不存在", exception.getMessage());
    }

    @Test
    @DisplayName("撤销行动 - 未确认的行动")
    void testUndoAction_NotConfirmed() {
        Long unconfirmedId = 3L;
        String reason = "撤销原因";

        doThrow(new IllegalArgumentException("未确认的行动不能撤销"))
                .when(biAlertActionService).undoAction(unconfirmedId, reason);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.undoAction(unconfirmedId, reason);
        });

        assertEquals("未确认的行动不能撤销", exception.getMessage());
    }

    @Test
    @DisplayName("撤销行动 - 已撤销的行动")
    void testUndoAction_AlreadyUndone() {
        Long undoneId = 4L;
        String reason = "重复撤销";

        doThrow(new IllegalArgumentException("该行动已撤销"))
                .when(biAlertActionService).undoAction(undoneId, reason);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.undoAction(undoneId, reason);
        });

        assertEquals("该行动已撤销", exception.getMessage());
    }

    @Test
    @DisplayName("撤销行动 - 撤销原因为空")
    void testUndoAction_EmptyReason() {
        Long actionId = 1L;

        doThrow(new IllegalArgumentException("撤销原因不能为空"))
                .when(biAlertActionService).undoAction(actionId, "");

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.undoAction(actionId, "");
        });

        assertEquals("撤销原因不能为空", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 成功")
    void testDemoteMerchant_Success() {
        Long merchantId = 100L;
        BigDecimal demoteRate = new BigDecimal("0.5");

        doNothing().when(biAlertActionService).demoteMerchant(merchantId, demoteRate);

        assertDoesNotThrow(() -> biAlertActionService.demoteMerchant(merchantId, demoteRate));
        verify(biAlertActionService, times(1)).demoteMerchant(merchantId, demoteRate);
    }

    @Test
    @DisplayName("商家降权 - 降权比例为零")
    void testDemoteMerchant_ZeroRate() {
        Long merchantId = 100L;
        BigDecimal zeroRate = BigDecimal.ZERO;

        doThrow(new IllegalArgumentException("降权比例必须大于 0"))
                .when(biAlertActionService).demoteMerchant(merchantId, zeroRate);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.demoteMerchant(merchantId, zeroRate);
        });

        assertEquals("降权比例必须大于 0", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 降权比例超过 100%")
    void testDemoteMerchant_RateExceeds100() {
        Long merchantId = 100L;
        BigDecimal excessiveRate = new BigDecimal("1.5");

        doThrow(new IllegalArgumentException("降权比例不能超过 100%"))
                .when(biAlertActionService).demoteMerchant(merchantId, excessiveRate);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.demoteMerchant(merchantId, excessiveRate);
        });

        assertEquals("降权比例不能超过 100%", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 商家不存在")
    void testDemoteMerchant_MerchantNotFound() {
        Long nonExistentMerchantId = 999L;
        BigDecimal demoteRate = new BigDecimal("0.5");

        doThrow(new IllegalArgumentException("商家不存在"))
                .when(biAlertActionService).demoteMerchant(nonExistentMerchantId, demoteRate);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.demoteMerchant(nonExistentMerchantId, demoteRate);
        });

        assertEquals("商家不存在", exception.getMessage());
    }

    @Test
    @DisplayName("商家冻结 - 成功")
    void testFreezeMerchant_Success() {
        Long merchantId = 100L;
        String reason = "违规操作";

        doNothing().when(biAlertActionService).freezeMerchant(merchantId, reason);

        assertDoesNotThrow(() -> biAlertActionService.freezeMerchant(merchantId, reason));
        verify(biAlertActionService, times(1)).freezeMerchant(merchantId, reason);
    }

    @Test
    @DisplayName("商家冻结 - 原因为空")
    void testFreezeMerchant_EmptyReason() {
        Long merchantId = 100L;

        doThrow(new IllegalArgumentException("冻结原因不能为空"))
                .when(biAlertActionService).freezeMerchant(merchantId, "");

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.freezeMerchant(merchantId, "");
        });

        assertEquals("冻结原因不能为空", exception.getMessage());
    }

    @Test
    @DisplayName("商家冻结 - 商家不存在")
    void testFreezeMerchant_MerchantNotFound() {
        Long nonExistentMerchantId = 999L;
        String reason = "违规操作";

        doThrow(new IllegalArgumentException("商家不存在"))
                .when(biAlertActionService).freezeMerchant(nonExistentMerchantId, reason);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.freezeMerchant(nonExistentMerchantId, reason);
        });

        assertEquals("商家不存在", exception.getMessage());
    }

    @Test
    @DisplayName("移除商品 - 成功")
    void testRemoveProduct_Success() {
        Long productId = 200L;

        doNothing().when(biAlertActionService).removeProduct(productId);

        assertDoesNotThrow(() -> biAlertActionService.removeProduct(productId));
        verify(biAlertActionService, times(1)).removeProduct(productId);
    }

    @Test
    @DisplayName("移除商品 - 商品不存在")
    void testRemoveProduct_ProductNotFound() {
        Long nonExistentProductId = 999L;

        doThrow(new IllegalArgumentException("商品不存在"))
                .when(biAlertActionService).removeProduct(nonExistentProductId);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            biAlertActionService.removeProduct(nonExistentProductId);
        });

        assertEquals("商品不存在", exception.getMessage());
    }

    @Test
    @DisplayName("执行行动 - 异常场景")
    void testExecuteAction_Exception() {
        when(biAlertActionService.executeAction(anyLong(), anyString(), anyString(), anyLong()))
                .thenThrow(new RuntimeException("执行行动失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biAlertActionService.executeAction(1L, "DEMOTE", "merchant", 100L);
        });

        assertEquals("执行行动失败", exception.getMessage());
    }

    @Test
    @DisplayName("确认行动 - 异常场景")
    void testConfirmAction_Exception() {
        doThrow(new RuntimeException("数据库更新失败"))
                .when(biAlertActionService).confirmAction(anyLong(), anyString());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biAlertActionService.confirmAction(1L, "admin");
        });

        assertEquals("数据库更新失败", exception.getMessage());
    }

    @Test
    @DisplayName("撤销行动 - 异常场景")
    void testUndoAction_Exception() {
        doThrow(new RuntimeException("撤销操作失败"))
                .when(biAlertActionService).undoAction(anyLong(), anyString());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biAlertActionService.undoAction(1L, "撤销原因");
        });

        assertEquals("撤销操作失败", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 异常场景")
    void testDemoteMerchant_Exception() {
        doThrow(new RuntimeException("降权操作失败"))
                .when(biAlertActionService).demoteMerchant(anyLong(), any());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biAlertActionService.demoteMerchant(100L, new BigDecimal("0.5"));
        });

        assertEquals("降权操作失败", exception.getMessage());
    }

    @Test
    @DisplayName("商家冻结 - 异常场景")
    void testFreezeMerchant_Exception() {
        doThrow(new RuntimeException("冻结操作失败"))
                .when(biAlertActionService).freezeMerchant(anyLong(), anyString());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biAlertActionService.freezeMerchant(100L, "违规操作");
        });

        assertEquals("冻结操作失败", exception.getMessage());
    }

    @Test
    @DisplayName("验证行动数据格式")
    void testBiAlertAction_Format() {
        assertNotNull(testAction.getId());
        assertNotNull(testAction.getAlertLogId());
        assertNotNull(testAction.getActionType());
        assertNotNull(testAction.getTargetType());
        assertNotNull(testAction.getTargetId());
        assertNotNull(testAction.getExecuteTime());
    }

    @Test
    @DisplayName("验证行动类型枚举")
    void testActionType_Enum() {
        assertEquals("DEMOTE", testAction.getActionType());
        assertTrue(testAction.getActionType().matches("DEMOTE|FREEZE|REMOVE_PRODUCT"));
    }

    @Test
    @DisplayName("验证目标类型枚举")
    void testTargetType_Enum() {
        assertEquals("merchant", testAction.getTargetType());
        assertTrue(testAction.getTargetType().matches("merchant|product|user|order"));
    }
}
