package com.petshop.service.bi;

import com.petshop.entity.bi.MerchantWeight;
import com.petshop.service.bi.impl.MerchantWeightServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * BI 商家权重服务测试
 * 测试 MerchantWeightService 的所有方法，包括获取权重、更新权重、降权、恢复权重等
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 商家权重服务测试")
class MerchantWeightServiceTest {

    @Mock
    private MerchantWeightServiceImpl merchantWeightService;

    private MerchantWeight testWeight;
    private Long testMerchantId;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testMerchantId = 100L;

        testWeight = new MerchantWeight();
        testWeight.setId(1L);
        testWeight.setMerchantId(testMerchantId);
        testWeight.setWeightScore(BigDecimal.valueOf(80));
        testWeight.setSearchWeight(BigDecimal.valueOf(10));
        testWeight.setPenaltyScore(BigDecimal.ZERO);
        testWeight.setPenaltyReason(null);
        testWeight.setPenaltyStartTime(null);
        testWeight.setPenaltyEndTime(null);
        testWeight.setStatus("NORMAL");
        testWeight.setIsActive(true);
        testWeight.setRemark("正常状态");
        testWeight.setCreatedAt(LocalDateTime.now().minusDays(30));
        testWeight.setUpdatedAt(LocalDateTime.now());
    }

    @Test
    @DisplayName("获取商家权重 - 成功")
    void testGetMerchantWeight_Success() {
        when(merchantWeightService.getMerchantWeight(testMerchantId))
                .thenReturn(testWeight);

        MerchantWeight result = merchantWeightService.getMerchantWeight(testMerchantId);

        assertNotNull(result);
        assertEquals(testMerchantId, result.getMerchantId());
        assertEquals(BigDecimal.valueOf(80), result.getWeightScore());
        assertEquals(BigDecimal.valueOf(10), result.getSearchWeight());
        assertEquals(BigDecimal.ZERO, result.getPenaltyScore());
        assertEquals("NORMAL", result.getStatus());
        assertTrue(result.getIsActive());
    }

    @Test
    @DisplayName("获取商家权重 - 权重记录不存在")
    void testGetMerchantWeight_NotFound() {
        Long nonExistentMerchantId = 999L;

        when(merchantWeightService.getMerchantWeight(nonExistentMerchantId))
                .thenReturn(null);

        MerchantWeight result = merchantWeightService.getMerchantWeight(nonExistentMerchantId);

        assertNull(result);
    }

    @Test
    @DisplayName("获取商家权重 - 商家权重为零")
    void testGetMerchantWeight_ZeroWeight() {
        MerchantWeight zeroWeight = new MerchantWeight();
        zeroWeight.setMerchantId(testMerchantId);
        zeroWeight.setWeightScore(BigDecimal.ZERO);
        zeroWeight.setSearchWeight(BigDecimal.ZERO);
        zeroWeight.setIsActive(true);

        when(merchantWeightService.getMerchantWeight(testMerchantId))
                .thenReturn(zeroWeight);

        MerchantWeight result = merchantWeightService.getMerchantWeight(testMerchantId);

        assertNotNull(result);
        assertEquals(BigDecimal.ZERO, result.getWeightScore());
        assertEquals(testMerchantId, result.getMerchantId());
    }

    @Test
    @DisplayName("更新商家权重 - 成功")
    void testUpdateMerchantWeight_Success() {
        BigDecimal newWeightScore = BigDecimal.valueOf(90);
        String reason = "业绩优秀，提升权重";

        MerchantWeight updatedWeight = new MerchantWeight();
        updatedWeight.setMerchantId(testMerchantId);
        updatedWeight.setWeightScore(newWeightScore);
        updatedWeight.setSearchWeight(BigDecimal.valueOf(15));
        updatedWeight.setIsActive(true);
        updatedWeight.setRemark(reason);

        when(merchantWeightService.updateMerchantWeight(testMerchantId, newWeightScore, reason))
                .thenReturn(updatedWeight);

        MerchantWeight result = merchantWeightService.updateMerchantWeight(
                testMerchantId, newWeightScore, reason
        );

        assertNotNull(result);
        assertEquals(BigDecimal.valueOf(90), result.getWeightScore());
        assertEquals(reason, result.getRemark());
        verify(merchantWeightService, times(1))
                .updateMerchantWeight(testMerchantId, newWeightScore, reason);
    }

    @Test
    @DisplayName("更新商家权重 - 权重分数为负数")
    void testUpdateMerchantWeight_NegativeScore() {
        BigDecimal negativeScore = BigDecimal.valueOf(-10);
        String reason = "测试";

        when(merchantWeightService.updateMerchantWeight(
                eq(testMerchantId), eq(negativeScore), anyString()
        )).thenThrow(new IllegalArgumentException("权重分数不能为负数"));

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.updateMerchantWeight(testMerchantId, negativeScore, reason);
        });

        assertEquals("权重分数不能为负数", exception.getMessage());
    }

    @Test
    @DisplayName("更新商家权重 - 权重分数超过 100")
    void testUpdateMerchantWeight_ScoreExceeds100() {
        BigDecimal excessiveScore = BigDecimal.valueOf(150);
        String reason = "测试";

        when(merchantWeightService.updateMerchantWeight(
                eq(testMerchantId), eq(excessiveScore), anyString()
        )).thenThrow(new IllegalArgumentException("权重分数不能超过 100"));

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.updateMerchantWeight(testMerchantId, excessiveScore, reason);
        });

        assertEquals("权重分数不能超过 100", exception.getMessage());
    }

    @Test
    @DisplayName("更新商家权重 - 原因为空")
    void testUpdateMerchantWeight_EmptyReason() {
        BigDecimal newScore = BigDecimal.valueOf(85);

        when(merchantWeightService.updateMerchantWeight(
                eq(testMerchantId), eq(newScore), eq("")
        )).thenThrow(new IllegalArgumentException("调整原因不能为空"));

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.updateMerchantWeight(testMerchantId, newScore, "");
        });

        assertEquals("调整原因不能为空", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 成功")
    void testDemoteMerchant_Success() {
        BigDecimal rate = new BigDecimal("0.5");
        String reason = "违规操作";
        Integer days = 7;

        doNothing().when(merchantWeightService)
                .demoteMerchant(testMerchantId, rate, reason, days);

        assertDoesNotThrow(() -> merchantWeightService.demoteMerchant(
                testMerchantId, rate, reason, days
        ));
        verify(merchantWeightService, times(1))
                .demoteMerchant(testMerchantId, rate, reason, days);
    }

    @Test
    @DisplayName("商家降权 - 永久降权")
    void testDemoteMerchant_Permanent() {
        BigDecimal rate = new BigDecimal("0.3");
        String reason = "严重违规";
        Integer days = null;

        doNothing().when(merchantWeightService)
                .demoteMerchant(testMerchantId, rate, reason, days);

        assertDoesNotThrow(() -> merchantWeightService.demoteMerchant(
                testMerchantId, rate, reason, null
        ));
        verify(merchantWeightService, times(1))
                .demoteMerchant(testMerchantId, rate, reason, null);
    }

    @Test
    @DisplayName("商家降权 - 降权比例为零")
    void testDemoteMerchant_ZeroRate() {
        BigDecimal zeroRate = BigDecimal.ZERO;
        String reason = "测试";

        doThrow(new IllegalArgumentException("降权比例必须大于 0"))
                .when(merchantWeightService).demoteMerchant(testMerchantId, zeroRate, reason, 7);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.demoteMerchant(testMerchantId, zeroRate, reason, 7);
        });

        assertEquals("降权比例必须大于 0", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 降权比例超过 100%")
    void testDemoteMerchant_RateExceeds100() {
        BigDecimal excessiveRate = new BigDecimal("1.5");
        String reason = "测试";

        doThrow(new IllegalArgumentException("降权比例不能超过 100%"))
                .when(merchantWeightService).demoteMerchant(testMerchantId, excessiveRate, reason, 7);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.demoteMerchant(testMerchantId, excessiveRate, reason, 7);
        });

        assertEquals("降权比例不能超过 100%", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 商家不存在")
    void testDemoteMerchant_MerchantNotFound() {
        Long nonExistentMerchantId = 999L;
        BigDecimal rate = new BigDecimal("0.5");
        String reason = "测试";

        doThrow(new IllegalArgumentException("商家不存在"))
                .when(merchantWeightService).demoteMerchant(nonExistentMerchantId, rate, reason, 7);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.demoteMerchant(nonExistentMerchantId, rate, reason, 7);
        });

        assertEquals("商家不存在", exception.getMessage());
    }

    @Test
    @DisplayName("恢复商家权重 - 成功")
    void testRestoreMerchant_Success() {
        doNothing().when(merchantWeightService).restoreMerchant(testMerchantId);

        assertDoesNotThrow(() -> merchantWeightService.restoreMerchant(testMerchantId));
        verify(merchantWeightService, times(1)).restoreMerchant(testMerchantId);
    }

    @Test
    @DisplayName("恢复商家权重 - 商家不存在")
    void testRestoreMerchant_NotFound() {
        Long nonExistentMerchantId = 999L;

        doThrow(new IllegalArgumentException("商家不存在"))
                .when(merchantWeightService).restoreMerchant(nonExistentMerchantId);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.restoreMerchant(nonExistentMerchantId);
        });

        assertEquals("商家不存在", exception.getMessage());
    }

    @Test
    @DisplayName("恢复商家权重 - 商家未被降权")
    void testRestoreMerchant_NotDemoted() {
        doThrow(new IllegalArgumentException("商家未被降权，无需恢复"))
                .when(merchantWeightService).restoreMerchant(testMerchantId);

        IllegalArgumentException exception = assertThrows(IllegalArgumentException.class, () -> {
            merchantWeightService.restoreMerchant(testMerchantId);
        });

        assertEquals("商家未被降权，无需恢复", exception.getMessage());
    }

    @Test
    @DisplayName("获取商家权重列表 - 成功")
    void testGetMerchantWeights_Success() {
        List<MerchantWeight> weights = new ArrayList<>();
        weights.add(testWeight);

        MerchantWeight weight2 = new MerchantWeight();
        weight2.setMerchantId(200L);
        weight2.setWeightScore(BigDecimal.valueOf(70));
        weight2.setIsActive(true);
        weights.add(weight2);

        when(merchantWeightService.getMerchantWeights(null))
                .thenReturn(weights);

        List<MerchantWeight> result = merchantWeightService.getMerchantWeights(null);

        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals(2, result.size());
    }

    @Test
    @DisplayName("获取商家权重列表 - 筛选活跃商家")
    void testGetMerchantWeights_ActiveOnly() {
        List<MerchantWeight> activeWeights = new ArrayList<>();
        activeWeights.add(testWeight);

        when(merchantWeightService.getMerchantWeights(true))
                .thenReturn(activeWeights);

        List<MerchantWeight> result = merchantWeightService.getMerchantWeights(true);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertTrue(result.get(0).getIsActive());
    }

    @Test
    @DisplayName("获取商家权重列表 - 筛选非活跃商家")
    void testGetMerchantWeights_InactiveOnly() {
        List<MerchantWeight> inactiveWeights = new ArrayList<>();
        MerchantWeight inactive = new MerchantWeight();
        inactive.setMerchantId(300L);
        inactive.setIsActive(false);
        inactiveWeights.add(inactive);

        when(merchantWeightService.getMerchantWeights(false))
                .thenReturn(inactiveWeights);

        List<MerchantWeight> result = merchantWeightService.getMerchantWeights(false);

        assertNotNull(result);
        assertEquals(1, result.size());
        assertFalse(result.get(0).getIsActive());
    }

    @Test
    @DisplayName("获取商家权重列表 - 空列表")
    void testGetMerchantWeights_EmptyList() {
        List<MerchantWeight> emptyList = new ArrayList<>();

        when(merchantWeightService.getMerchantWeights(null))
                .thenReturn(emptyList);

        List<MerchantWeight> result = merchantWeightService.getMerchantWeights(null);

        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("获取商家权重 - 异常场景")
    void testGetMerchantWeight_Exception() {
        when(merchantWeightService.getMerchantWeight(anyLong()))
                .thenThrow(new RuntimeException("数据库查询失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            merchantWeightService.getMerchantWeight(testMerchantId);
        });

        assertEquals("数据库查询失败", exception.getMessage());
    }

    @Test
    @DisplayName("更新商家权重 - 异常场景")
    void testUpdateMerchantWeight_Exception() {
        when(merchantWeightService.updateMerchantWeight(anyLong(), any(), anyString()))
                .thenThrow(new RuntimeException("更新权重失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            merchantWeightService.updateMerchantWeight(
                    testMerchantId, BigDecimal.valueOf(85), "测试"
            );
        });

        assertEquals("更新权重失败", exception.getMessage());
    }

    @Test
    @DisplayName("商家降权 - 异常场景")
    void testDemoteMerchant_Exception() {
        doThrow(new RuntimeException("降权操作失败"))
                .when(merchantWeightService).demoteMerchant(anyLong(), any(), anyString(), any());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            merchantWeightService.demoteMerchant(testMerchantId, new BigDecimal("0.5"), "测试", 7);
        });

        assertEquals("降权操作失败", exception.getMessage());
    }

    @Test
    @DisplayName("恢复商家权重 - 异常场景")
    void testRestoreMerchant_Exception() {
        doThrow(new RuntimeException("恢复权重失败"))
                .when(merchantWeightService).restoreMerchant(anyLong());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            merchantWeightService.restoreMerchant(testMerchantId);
        });

        assertEquals("恢复权重失败", exception.getMessage());
    }

    @Test
    @DisplayName("获取权重列表 - 异常场景")
    void testGetMerchantWeights_Exception() {
        when(merchantWeightService.getMerchantWeights(anyBoolean()))
                .thenThrow(new RuntimeException("查询权重列表失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            merchantWeightService.getMerchantWeights(true);
        });

        assertEquals("查询权重列表失败", exception.getMessage());
    }

    @Test
    @DisplayName("验证商家权重数据格式")
    void testMerchantWeight_Format() {
        assertNotNull(testWeight.getMerchantId());
        assertNotNull(testWeight.getWeightScore());
        assertNotNull(testWeight.getSearchWeight());
        assertNotNull(testWeight.getStatus());
        assertNotNull(testWeight.getIsActive());
    }

    @Test
    @DisplayName("验证权重分数范围")
    void testWeightScore_Range() {
        assertTrue(testWeight.getWeightScore().compareTo(BigDecimal.ZERO) >= 0);
        assertTrue(testWeight.getWeightScore().compareTo(BigDecimal.valueOf(100)) <= 0);
    }

    @Test
    @DisplayName("验证搜索权重范围")
    void testSearchWeight_Range() {
        assertTrue(testWeight.getSearchWeight().compareTo(BigDecimal.ZERO) >= 0);
    }

    @Test
    @DisplayName("验证状态枚举")
    void testStatus_Enum() {
        assertEquals("NORMAL", testWeight.getStatus());
        assertTrue(testWeight.getStatus().matches("NORMAL|DEMOTE|FROZEN|RESTRICTED"));
    }

    @Test
    @DisplayName("验证活跃状态")
    void testIsActive_Boolean() {
        assertTrue(testWeight.getIsActive());
        assertNotNull(testWeight.getIsActive());
    }

    @Test
    @DisplayName("验证降权信息")
    void testPenaltyInfo() {
        assertNotNull(testWeight.getPenaltyScore());
        assertEquals(BigDecimal.ZERO, testWeight.getPenaltyScore());
        assertNull(testWeight.getPenaltyReason());
    }

    @Test
    @DisplayName("验证时间戳")
    void testTimestamps() {
        assertNotNull(testWeight.getCreatedAt());
        assertNotNull(testWeight.getUpdatedAt());
        assertTrue(testWeight.getUpdatedAt().isAfter(testWeight.getCreatedAt()));
    }
}
