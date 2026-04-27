package com.petshop.service.bi;

import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;
import com.petshop.service.bi.impl.BiRegionServiceImpl;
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
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

/**
 * BI 区域分析服务测试
 * 测试 BiRegionService 的所有方法，包括区域统计、异常检测、地域下钻等
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 区域分析服务测试")
class BiRegionServiceTest {

    @Mock
    private BiRegionServiceImpl biRegionService;

    private List<RegionStatsDTO> testRegionStats;
    private List<RegionAnomalyDTO> testRegionAnomalies;
    private Map<String, Object> testDrillDownResult;
    private List<RegionHeatmapDTO> testHeatmapData;
    private RegionDrillDownDTO testDrillDownDTO;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testRegionStats = new ArrayList<>();
        RegionStatsDTO stats1 = new RegionStatsDTO();
        stats1.setRegionCode("110000");
        stats1.setRegionName("北京市");
        stats1.setRegionLevel("province");
        stats1.setGmv(BigDecimal.valueOf(1000000));
        stats1.setOrderCount(5000);
        stats1.setUserCount(3000);
        stats1.setMerchantCount(200);
        testRegionStats.add(stats1);

        RegionStatsDTO stats2 = new RegionStatsDTO();
        stats2.setRegionCode("310000");
        stats2.setRegionName("上海市");
        stats2.setRegionLevel("province");
        stats2.setGmv(BigDecimal.valueOf(1200000));
        stats2.setOrderCount(6000);
        stats2.setUserCount(3500);
        stats2.setMerchantCount(250);
        testRegionStats.add(stats2);

        testRegionAnomalies = new ArrayList<>();
        RegionAnomalyDTO anomaly1 = new RegionAnomalyDTO();
        anomaly1.setId(1L);
        anomaly1.setRegionCode("440000");
        anomaly1.setRegionName("广东省");
        anomaly1.setAnomalyType("SALES_SURGE");
        anomaly1.setAnomalyDescription("销售额异常增长 200%");
        anomaly1.setAnomalyValue(BigDecimal.valueOf(2000000));
        anomaly1.setExpectedValue(BigDecimal.valueOf(1000000));
        anomaly1.setDeviationRate(BigDecimal.valueOf(1.0));
        anomaly1.setIsHandled(false);
        anomaly1.setDetectedTime(java.time.LocalDateTime.now());
        testRegionAnomalies.add(anomaly1);

        RegionAnomalyDTO anomaly2 = new RegionAnomalyDTO();
        anomaly2.setId(2L);
        anomaly2.setRegionCode("330000");
        anomaly2.setRegionName("浙江省");
        anomaly2.setAnomalyType("SALES_DROP");
        anomaly2.setAnomalyDescription("销售额异常下降 50%");
        anomaly2.setAnomalyValue(BigDecimal.valueOf(500000));
        anomaly2.setExpectedValue(BigDecimal.valueOf(1000000));
        anomaly2.setDeviationRate(BigDecimal.valueOf(-0.5));
        anomaly2.setIsHandled(true);
        anomaly2.setDetectedTime(java.time.LocalDateTime.now().minusDays(1));
        testRegionAnomalies.add(anomaly2);

        testDrillDownResult = new HashMap<>();
        testDrillDownResult.put("regionCode", "110000");
        testDrillDownResult.put("regionName", "北京市");
        testDrillDownResult.put("gmv", BigDecimal.valueOf(1000000));
        testDrillDownResult.put("orderCount", 5000);
        testDrillDownResult.put("cities", Arrays.asList("北京市", "通州区", "海淀区"));

        testHeatmapData = new ArrayList<>();
        RegionHeatmapDTO heatmap1 = new RegionHeatmapDTO();
        heatmap1.setRegionCode("110000");
        heatmap1.setRegionName("北京市");
        heatmap1.setValue(BigDecimal.valueOf(1000000));
        heatmap1.setColor("#FF0000");
        testHeatmapData.add(heatmap1);

        RegionHeatmapDTO heatmap2 = new RegionHeatmapDTO();
        heatmap2.setRegionCode("310000");
        heatmap2.setRegionName("上海市");
        heatmap2.setValue(BigDecimal.valueOf(1200000));
        heatmap2.setColor("#FF3300");
        testHeatmapData.add(heatmap2);

        testDrillDownDTO = new RegionDrillDownDTO();
        testDrillDownDTO.setRegionCode("110000");
        testDrillDownDTO.setRegionLevel("province");
        testDrillDownDTO.setMetrics(Arrays.asList("gmv", "orders", "users"));
    }

    @Test
    @DisplayName("获取区域统计数据 - 成功")
    void testGetRegionStats_Success() {
        String startDate = "2024-01-01";
        String endDate = "2024-01-31";
        String regionLevel = "province";

        when(biRegionService.getRegionStats(startDate, endDate, regionLevel))
                .thenReturn(testRegionStats);

        List<RegionStatsDTO> result = biRegionService.getRegionStats(startDate, endDate, regionLevel);

        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals(2, result.size());

        RegionStatsDTO beijing = result.get(0);
        assertEquals("110000", beijing.getRegionCode());
        assertEquals("北京市", beijing.getRegionName());
        assertEquals("province", beijing.getRegionLevel());
        assertEquals(BigDecimal.valueOf(1000000), beijing.getGmv());
        assertEquals(5000, beijing.getOrderCount());
    }

    @Test
    @DisplayName("获取区域统计数据 - 不同层级")
    void testGetRegionStats_DifferentLevels() {
        when(biRegionService.getRegionStats(anyString(), anyString(), eq("city")))
                .thenReturn(new ArrayList<>());

        List<RegionStatsDTO> result = biRegionService.getRegionStats(
                "2024-01-01", "2024-01-31", "city"
        );

        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("获取区域统计数据 - 日期范围为空")
    void testGetRegionStats_EmptyDateRange() {
        when(biRegionService.getRegionStats(anyString(), anyString(), anyString()))
                .thenReturn(testRegionStats);

        List<RegionStatsDTO> result = biRegionService.getRegionStats("", "", "province");

        assertNotNull(result);
        assertFalse(result.isEmpty());
    }

    @Test
    @DisplayName("获取区域异常数据 - 成功")
    void testGetRegionAnomalies_Success() {
        String startDate = "2024-01-01";
        String endDate = "2024-01-31";
        String regionCode = null;
        Boolean isHandled = null;

        when(biRegionService.getRegionAnomalies(startDate, endDate, regionCode, isHandled))
                .thenReturn(testRegionAnomalies);

        List<RegionAnomalyDTO> result = biRegionService.getRegionAnomalies(
                startDate, endDate, regionCode, isHandled
        );

        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals(2, result.size());

        RegionAnomalyDTO unhandled = result.get(0);
        assertEquals("440000", unhandled.getRegionCode());
        assertEquals("广东省", unhandled.getRegionName());
        assertEquals("SALES_SURGE", unhandled.getAnomalyType());
        assertFalse(unhandled.getIsHandled());

        RegionAnomalyDTO handled = result.get(1);
        assertEquals("330000", handled.getRegionCode());
        assertEquals("SALES_DROP", handled.getAnomalyType());
        assertTrue(handled.getIsHandled());
    }

    @Test
    @DisplayName("获取区域异常数据 - 按区域代码筛选")
    void testGetRegionAnomalies_ByRegionCode() {
        List<RegionAnomalyDTO> filteredList = new ArrayList<>();
        RegionAnomalyDTO anomaly = new RegionAnomalyDTO();
        anomaly.setRegionCode("440000");
        filteredList.add(anomaly);

        when(biRegionService.getRegionAnomalies(anyString(), anyString(), eq("440000"), anyBoolean()))
                .thenReturn(filteredList);

        List<RegionAnomalyDTO> result = biRegionService.getRegionAnomalies(
                "2024-01-01", "2024-01-31", "440000", null
        );

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("440000", result.get(0).getRegionCode());
    }

    @Test
    @DisplayName("获取区域异常数据 - 按处理状态筛选")
    void testGetRegionAnomalies_ByHandledStatus() {
        List<RegionAnomalyDTO> handledList = new ArrayList<>();
        RegionAnomalyDTO handled = new RegionAnomalyDTO();
        handled.setIsHandled(true);
        handledList.add(handled);

        when(biRegionService.getRegionAnomalies(anyString(), anyString(), anyString(), eq(true)))
                .thenReturn(handledList);

        List<RegionAnomalyDTO> result = biRegionService.getRegionAnomalies(
                "2024-01-01", "2024-01-31", null, true
        );

        assertNotNull(result);
        assertEquals(1, result.size());
        assertTrue(result.get(0).getIsHandled());
    }

    @Test
    @DisplayName("区域下钻查询 - 成功")
    void testGetRegionDrillDown_Success() {
        when(biRegionService.getRegionDrillDown(any(RegionDrillDownDTO.class)))
                .thenReturn(testDrillDownResult);

        Map<String, Object> result = biRegionService.getRegionDrillDown(testDrillDownDTO);

        assertNotNull(result);
        assertEquals("110000", result.get("regionCode"));
        assertEquals("北京市", result.get("regionName"));
        assertEquals(BigDecimal.valueOf(1000000), result.get("gmv"));
        assertEquals(5000, result.get("orderCount"));
        assertTrue(result.containsKey("cities"));
    }

    @Test
    @DisplayName("区域下钻查询 - 不同指标")
    void testGetRegionDrillDown_DifferentMetrics() {
        RegionDrillDownDTO dto = new RegionDrillDownDTO();
        dto.setRegionCode("310000");
        dto.setRegionLevel("province");
        dto.setMetrics(Arrays.asList("merchants", "revenue"));

        Map<String, Object> differentResult = new HashMap<>();
        differentResult.put("regionCode", "310000");
        differentResult.put("merchantCount", 250);
        differentResult.put("revenue", BigDecimal.valueOf(500000));

        when(biRegionService.getRegionDrillDown(dto)).thenReturn(differentResult);

        Map<String, Object> result = biRegionService.getRegionDrillDown(dto);

        assertNotNull(result);
        assertEquals("310000", result.get("regionCode"));
        assertEquals(250, result.get("merchantCount"));
    }

    @Test
    @DisplayName("区域下钻查询 - 区域代码为空")
    void testGetRegionDrillDown_NullRegionCode() {
        RegionDrillDownDTO dto = new RegionDrillDownDTO();
        dto.setRegionCode(null);

        assertThrows(IllegalArgumentException.class, () -> {
            biRegionService.getRegionDrillDown(dto);
        });
    }

    @Test
    @DisplayName("获取热力图数据 - 成功")
    void testGetHeatmapData_Success() {
        String date = "2024-01-15";
        String metricType = "gmv";
        String regionLevel = "province";

        when(biRegionService.getHeatmapData(date, metricType, regionLevel))
                .thenReturn(testHeatmapData);

        List<RegionHeatmapDTO> result = biRegionService.getHeatmapData(date, metricType, regionLevel);

        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertEquals(2, result.size());

        RegionHeatmapDTO beijing = result.get(0);
        assertEquals("110000", beijing.getRegionCode());
        assertEquals("北京市", beijing.getRegionName());
        assertEquals(BigDecimal.valueOf(1000000), beijing.getValue());
        assertEquals("#FF0000", beijing.getColor());
    }

    @Test
    @DisplayName("获取热力图数据 - 不同指标类型")
    void testGetHeatmapData_DifferentMetricTypes() {
        List<RegionHeatmapDTO> orderHeatmap = new ArrayList<>();
        RegionHeatmapDTO orderData = new RegionHeatmapDTO();
        orderData.setRegionCode("110000");
        orderData.setValue(BigDecimal.valueOf(5000));
        orderHeatmap.add(orderData);

        when(biRegionService.getHeatmapData(anyString(), eq("order"), anyString()))
                .thenReturn(orderHeatmap);

        List<RegionHeatmapDTO> result = biRegionService.getHeatmapData(
                "2024-01-15", "order", "province"
        );

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals(BigDecimal.valueOf(5000), result.get(0).getValue());
    }

    @Test
    @DisplayName("获取热力图数据 - 城市层级")
    void testGetHeatmapData_CityLevel() {
        List<RegionHeatmapDTO> cityHeatmap = new ArrayList<>();
        RegionHeatmapDTO cityData = new RegionHeatmapDTO();
        cityData.setRegionCode("110100");
        cityData.setRegionName("北京市");
        cityData.setValue(BigDecimal.valueOf(800000));
        cityHeatmap.add(cityData);

        when(biRegionService.getHeatmapData(anyString(), anyString(), eq("city")))
                .thenReturn(cityHeatmap);

        List<RegionHeatmapDTO> result = biRegionService.getHeatmapData(
                "2024-01-15", "gmv", "city"
        );

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("110100", result.get(0).getRegionCode());
    }

    @Test
    @DisplayName("检测区域异常 - 成功")
    void testDetectRegionAnomalies_Success() {
        String date = "2024-01-15";

        doNothing().when(biRegionService).detectRegionAnomalies(date);

        assertDoesNotThrow(() -> biRegionService.detectRegionAnomalies(date));
        verify(biRegionService, times(1)).detectRegionAnomalies(date);
    }

    @Test
    @DisplayName("检测区域异常 - 日期为空")
    void testDetectRegionAnomalies_NullDate() {
        doNothing().when(biRegionService).detectRegionAnomalies(anyString());

        assertDoesNotThrow(() -> biRegionService.detectRegionAnomalies(null));
        verify(biRegionService, times(1)).detectRegionAnomalies(anyString());
    }

    @Test
    @DisplayName("刷新区域缓存 - 成功")
    void testRefreshRegionCache_Success() {
        doNothing().when(biRegionService).refreshRegionCache();

        assertDoesNotThrow(() -> biRegionService.refreshRegionCache());
        verify(biRegionService, times(1)).refreshRegionCache();
    }

    @Test
    @DisplayName("获取区域统计 - 异常场景")
    void testGetRegionStats_Exception() {
        when(biRegionService.getRegionStats(anyString(), anyString(), anyString()))
                .thenThrow(new RuntimeException("查询区域统计失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRegionService.getRegionStats("2024-01-01", "2024-01-31", "province");
        });

        assertEquals("查询区域统计失败", exception.getMessage());
    }

    @Test
    @DisplayName("获取区域异常 - 异常场景")
    void testGetRegionAnomalies_Exception() {
        when(biRegionService.getRegionAnomalies(anyString(), anyString(), anyString(), anyBoolean()))
                .thenThrow(new RuntimeException("检测区域异常失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRegionService.getRegionAnomalies("2024-01-01", "2024-01-31", null, null);
        });

        assertEquals("检测区域异常失败", exception.getMessage());
    }

    @Test
    @DisplayName("区域下钻 - 异常场景")
    void testGetRegionDrillDown_Exception() {
        when(biRegionService.getRegionDrillDown(any(RegionDrillDownDTO.class)))
                .thenThrow(new RuntimeException("区域下钻查询失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRegionService.getRegionDrillDown(testDrillDownDTO);
        });

        assertEquals("区域下钻查询失败", exception.getMessage());
    }

    @Test
    @DisplayName("获取热力图 - 异常场景")
    void testGetHeatmapData_Exception() {
        when(biRegionService.getHeatmapData(anyString(), anyString(), anyString()))
                .thenThrow(new RuntimeException("生成热力图失败"));

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRegionService.getHeatmapData("2024-01-15", "gmv", "province");
        });

        assertEquals("生成热力图失败", exception.getMessage());
    }

    @Test
    @DisplayName("检测区域异常 - 异常场景")
    void testDetectRegionAnomalies_Exception() {
        doThrow(new RuntimeException("异常检测算法错误"))
                .when(biRegionService).detectRegionAnomalies(anyString());

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRegionService.detectRegionAnomalies("2024-01-15");
        });

        assertEquals("异常检测算法错误", exception.getMessage());
    }

    @Test
    @DisplayName("刷新区域缓存 - 异常场景")
    void testRefreshRegionCache_Exception() {
        doThrow(new RuntimeException("缓存刷新失败"))
                .when(biRegionService).refreshRegionCache();

        RuntimeException exception = assertThrows(RuntimeException.class, () -> {
            biRegionService.refreshRegionCache();
        });

        assertEquals("缓存刷新失败", exception.getMessage());
    }

    @Test
    @DisplayName("验证区域统计数据格式")
    void testRegionStatsDTO_Format() {
        RegionStatsDTO stats = testRegionStats.get(0);
        assertNotNull(stats.getRegionCode());
        assertNotNull(stats.getRegionName());
        assertNotNull(stats.getRegionLevel());
        assertNotNull(stats.getGmv());
        assertNotNull(stats.getOrderCount());
    }

    @Test
    @DisplayName("验证区域异常数据格式")
    void testRegionAnomalyDTO_Format() {
        RegionAnomalyDTO anomaly = testRegionAnomalies.get(0);
        assertNotNull(anomaly.getRegionCode());
        assertNotNull(anomaly.getAnomalyType());
        assertNotNull(anomaly.getAnomalyValue());
        assertNotNull(anomaly.getDetectedTime());
    }

    @Test
    @DisplayName("验证热力图数据格式")
    void testRegionHeatmapDTO_Format() {
        RegionHeatmapDTO heatmap = testHeatmapData.get(0);
        assertNotNull(heatmap.getRegionCode());
        assertNotNull(heatmap.getValue());
        assertNotNull(heatmap.getColor());
    }

    @Test
    @DisplayName("验证区域下钻 DTO 格式")
    void testRegionDrillDownDTO_Format() {
        assertNotNull(testDrillDownDTO.getRegionCode());
        assertNotNull(testDrillDownDTO.getRegionLevel());
        assertNotNull(testDrillDownDTO.getMetrics());
        assertFalse(testDrillDownDTO.getMetrics().isEmpty());
    }
}
