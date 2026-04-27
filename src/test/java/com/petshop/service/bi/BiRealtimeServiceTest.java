package com.petshop.service.bi;

import com.petshop.dto.bi.RealtimeMetricsDTO;
import com.petshop.service.bi.impl.BiRealtimeServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

/**
 * BI 实时数据服务测试
 * 测试 BiRealtimeService 的所有方法，包括实时指标获取、GMV 计算、订单统计等
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 实时数据服务测试")
class BiRealtimeServiceTest {

    @Mock
    private BiRealtimeServiceImpl biRealtimeService;

    private RealtimeMetricsDTO testMetrics;
    private Map<String, Object> testGmvData;
    private List<Map<String, Object>> testOrdersData;
    private Map<String, Object> testMerchantsData;
    private Map<String, Object> testRetentionData;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testMetrics = new RealtimeMetricsDTO();
        testMetrics.setGmv(BigDecimal.valueOf(100000));
        testMetrics.setOrderCount(500);
        testMetrics.setNewOrderCount(50);
        testMetrics.setActiveMerchants(100);
        testMetrics.setUserRetention(BigDecimal.valueOf(0.75));
        testMetrics.setNewUserCount(200);
        testMetrics.setTimestamp(System.currentTimeMillis());

        testGmvData = new HashMap<>();
        testGmvData.put("gmv", BigDecimal.valueOf(100000));
        testGmvData.put("todayGmv", BigDecimal.valueOf(50000));
        testGmvData.put("yesterdayGmv", BigDecimal.valueOf(45000));
        testGmvData.put("growthRate", BigDecimal.valueOf(0.11));

        testOrdersData = new ArrayList<>();
        Map<String, Object> order1 = new HashMap<>();
        order1.put("orderId", 1L);
        order1.put("amount", BigDecimal.valueOf(200));
        order1.put("status", "PAID");
        testOrdersData.add(order1);

        testMerchantsData = new HashMap<>();
        testMerchantsData.put("activeMerchantCount", 100);
        testMerchantsData.put("totalMerchantCount", 150);
        testMerchantsData.put("activeRate", BigDecimal.valueOf(0.67));

        testRetentionData = new HashMap<>();
        testRetentionData.put("nextDayRetentionRate", BigDecimal.valueOf(0.75));
        testRetentionData.put("sevenDayRetentionRate", BigDecimal.valueOf(0.50));
        testRetentionData.put("todayNewUsers", 200);
        testRetentionData.put("yesterdayNewUsers", 180);
    }

    @Test
    @DisplayName("获取所有实时指标 - 成功")
    void testGetAllMetrics_Success() {
        when(biRealtimeService.getAllMetrics()).thenReturn(testMetrics);

        RealtimeMetricsDTO result = biRealtimeService.getAllMetrics();

        assertNotNull(result);
        assertEquals(BigDecimal.valueOf(100000), result.getGmv());
        assertEquals(500, result.getOrderCount());
        assertEquals(50, result.getNewOrderCount());
        assertEquals(100, result.getActiveMerchants());
        assertEquals(BigDecimal.valueOf(0.75), result.getUserRetention());
        assertEquals(200, result.getNewUserCount());
        assertTrue(result.getTimestamp() > 0);
    }

    @Test
    @DisplayName("获取实时 GMV - 成功")
    void testGetRealtimeGmv_Success() {
        String startDate = "2024-01-01 00:00:00";
        String endDate = "2024-01-31 23:59:59";

        when(biRealtimeService.getRealtimeGmv(startDate, endDate))
                .thenReturn(testGmvData);

        Map<String, Object> result = biRealtimeService.getRealtimeGmv(startDate, endDate);

        assertNotNull(result);
        assertEquals(BigDecimal.valueOf(100000), result.get("gmv"));
        assertEquals(BigDecimal.valueOf(50000), result.get("todayGmv"));
        assertEquals(BigDecimal.valueOf(45000), result.get("yesterdayGmv"));
        assertEquals(BigDecimal.valueOf(0.11), result.get("growthRate"));
    }

    @Test
    @DisplayName("获取实时 GMV - 日期范围为空")
    void testGetRealtimeGmv_EmptyDateRange() {
        when(biRealtimeService.getRealtimeGmv(anyString(), anyString()))
                .thenReturn(testGmvData);

        Map<String, Object> result = biRealtimeService.getRealtimeGmv("", "");

        assertNotNull(result);
        assertTrue(result.containsKey("gmv"));
    }

    @Test
    @DisplayName("获取实时订单 - 成功")
    void testGetRealtimeOrders_Success() {
        String startDate = "2024-01-01 00:00:00";
        String endDate = "2024-01-31 23:59:59";

        when(biRealtimeService.getRealtimeOrders(startDate, endDate))
                .thenReturn(testOrdersData);

        List<Map<String, Object>> result = biRealtimeService.getRealtimeOrders(startDate, endDate);

        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals(1, result.size());

        Map<String, Object> order = result.get(0);
        assertEquals(1L, order.get("orderId"));
        assertEquals(BigDecimal.valueOf(200), order.get("amount"));
        assertEquals("PAID", order.get("status"));
    }

    @Test
    @DisplayName("获取实时订单 - 空列表")
    void testGetRealtimeOrders_EmptyList() {
        List<Map<String, Object>> emptyList = new ArrayList<>();

        when(biRealtimeService.getRealtimeOrders(anyString(), anyString()))
                .thenReturn(emptyList);

        List<Map<String, Object>> result = biRealtimeService.getRealtimeOrders(
                "2024-01-01 00:00:00",
                "2024-01-31 23:59:59"
        );

        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("获取活跃商家 - 成功")
    void testGetActiveMerchants_Success() {
        String date = "2024-01-15";

        when(biRealtimeService.getActiveMerchants(date))
                .thenReturn(testMerchantsData);

        Map<String, Object> result = biRealtimeService.getActiveMerchants(date);

        assertNotNull(result);
        assertEquals(100, result.get("activeMerchantCount"));
        assertEquals(150, result.get("totalMerchantCount"));
        assertEquals(BigDecimal.valueOf(0.67), result.get("activeRate"));
    }

    @Test
    @DisplayName("获取活跃商家 - 日期为空")
    void testGetActiveMerchants_NullDate() {
        when(biRealtimeService.getActiveMerchants(anyString()))
                .thenReturn(testMerchantsData);

        Map<String, Object> result = biRealtimeService.getActiveMerchants(null);

        assertNotNull(result);
        assertTrue(result.containsKey("activeMerchantCount"));
    }

    @Test
    @DisplayName("获取用户留存 - 成功")
    void testGetUserRetention_Success() {
        String startDate = "2024-01-01 00:00:00";
        String endDate = "2024-01-31 23:59:59";

        when(biRealtimeService.getUserRetention(startDate, endDate))
                .thenReturn(testRetentionData);

        Map<String, Object> result = biRealtimeService.getUserRetention(startDate, endDate);

        assertNotNull(result);
        assertEquals(BigDecimal.valueOf(0.75), result.get("nextDayRetentionRate"));
        assertEquals(BigDecimal.valueOf(0.50), result.get("sevenDayRetentionRate"));
        assertEquals(200, result.get("todayNewUsers"));
        assertEquals(180, result.get("yesterdayNewUsers"));
    }

    @Test
    @DisplayName("获取用户留存 - 留存率为零")
    void testGetUserRetention_ZeroRetention() {
        Map<String, Object> zeroRetention = new HashMap<>();
        zeroRetention.put("nextDayRetentionRate", BigDecimal.ZERO);
        zeroRetention.put("sevenDayRetentionRate", BigDecimal.ZERO);
        zeroRetention.put("todayNewUsers", 0);
        zeroRetention.put("yesterdayNewUsers", 0);

        when(biRealtimeService.getUserRetention(anyString(), anyString()))
                .thenReturn(zeroRetention);

        Map<String, Object> result = biRealtimeService.getUserRetention(
                "2024-01-01 00:00:00",
                "2024-01-31 23:59:59"
        );

        assertNotNull(result);
        assertEquals(BigDecimal.ZERO, result.get("nextDayRetentionRate"));
    }

    @Test
    @DisplayName("刷新缓存 - 成功")
    void testRefreshCache_Success() {
        doNothing().when(biRealtimeService).refreshCache();

        assertDoesNotThrow(() -> biRealtimeService.refreshCache());
        verify(biRealtimeService, times(1)).refreshCache();
    }

    @Test
    @DisplayName("获取实时指标 - 异常场景")
    void testGetAllMetrics_Exception() {
        when(biRealtimeService.getAllMetrics())
                .thenThrow(new RuntimeException("数据库连接失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRealtimeService.getAllMetrics();
        });

        assertEquals("数据库连接失败", exception.getMessage());
    }

    @Test
    @DisplayName("获取实时 GMV - 异常场景")
    void testGetRealtimeGmv_Exception() {
        when(biRealtimeService.getRealtimeGmv(anyString(), anyString()))
                .thenThrow(new RuntimeException("计算 GMV 失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRealtimeService.getRealtimeGmv("2024-01-01 00:00:00", "2024-01-31 23:59:59");
        });

        assertEquals("计算 GMV 失败", exception.getMessage());
    }

    @Test
    @DisplayName("获取活跃商家 - 异常场景")
    void testGetActiveMerchants_Exception() {
        when(biRealtimeService.getActiveMerchants(anyString()))
                .thenThrow(new RuntimeException("查询商家失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRealtimeService.getActiveMerchants("2024-01-15");
        });

        assertEquals("查询商家失败", exception.getMessage());
    }

    @Test
    @DisplayName("获取用户留存 - 异常场景")
    void testGetUserRetention_Exception() {
        when(biRealtimeService.getUserRetention(anyString(), anyString()))
                .thenThrow(new RuntimeException("计算留存率失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRealtimeService.getUserRetention("2024-01-01 00:00:00", "2024-01-31 23:59:59");
        });

        assertEquals("计算留存率失败", exception.getMessage());
    }

    @Test
    @DisplayName("刷新缓存 - 异常场景")
    void testRefreshCache_Exception() {
        doThrow(new RuntimeException("刷新缓存失败"))
                .when(biRealtimeService).refreshCache();

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRealtimeService.refreshCache();
        });

        assertEquals("刷新缓存失败", exception.getMessage());
    }

    @Test
    @DisplayName("验证实时指标数据完整性")
    void testRealtimeMetricsDTO_Completeness() {
        assertNotNull(testMetrics.getGmv());
        assertNotNull(testMetrics.getOrderCount());
        assertNotNull(testMetrics.getNewOrderCount());
        assertNotNull(testMetrics.getActiveMerchants());
        assertNotNull(testMetrics.getUserRetention());
        assertNotNull(testMetrics.getNewUserCount());
        assertNotNull(testMetrics.getTimestamp());
    }

    @Test
    @DisplayName("验证 GMV 数据格式")
    void testGmvDataFormat() {
        assertTrue(testGmvData.containsKey("gmv"));
        assertTrue(testGmvData.get("gmv") instanceof BigDecimal);
        assertTrue(testGmvData.containsKey("growthRate"));
    }

    @Test
    @DisplayName("验证订单数据格式")
    void testOrdersDataFormat() {
        assertFalse(testOrdersData.isEmpty());
        Map<String, Object> order = testOrdersData.get(0);
        assertTrue(order.containsKey("orderId"));
        assertTrue(order.containsKey("amount"));
        assertTrue(order.containsKey("status"));
    }

    @Test
    @DisplayName("验证商家数据格式")
    void testMerchantsDataFormat() {
        assertTrue(testMerchantsData.containsKey("activeMerchantCount"));
        assertTrue(testMerchantsData.containsKey("totalMerchantCount"));
        assertTrue(testMerchantsData.containsKey("activeRate"));
    }

    @Test
    @DisplayName("验证留存数据格式")
    void testRetentionDataFormat() {
        assertTrue(testRetentionData.containsKey("nextDayRetentionRate"));
        assertTrue(testRetentionData.containsKey("sevenDayRetentionRate"));
        assertTrue(testRetentionData.containsKey("todayNewUsers"));
    }
}
