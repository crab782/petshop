package com.petshop.controller.bi;

import com.petshop.dto.bi.RegionAnomalyDTO;
import com.petshop.dto.bi.RegionDrillDownDTO;
import com.petshop.dto.bi.RegionHeatmapDTO;
import com.petshop.dto.bi.RegionStatsDTO;
import com.petshop.service.bi.BiRegionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.*;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * BI 区域分析控制器集成测试
 * 测试 BiRegionController 的所有接口，包括区域统计、异常检测、地域下钻、热力图等
 */
@WebMvcTest(BiRegionController.class)
@DisplayName("BI 区域分析控制器集成测试")
class BiRegionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BiRegionService biRegionService;

    private List<RegionStatsDTO> testRegionStats;
    private List<RegionAnomalyDTO> testRegionAnomalies;
    private Map<String, Object> testDrillDownResult;
    private List<RegionHeatmapDTO> testHeatmapData;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testRegionStats = new ArrayList<>();
        RegionStatsDTO stats = new RegionStatsDTO();
        stats.setRegionCode("110000");
        stats.setRegionName("北京市");
        stats.setRegionLevel("province");
        stats.setGmv(BigDecimal.valueOf(1000000));
        stats.setOrderCount(5000);
        stats.setUserCount(3000);
        stats.setMerchantCount(200);
        testRegionStats.add(stats);

        testRegionAnomalies = new ArrayList<>();
        RegionAnomalyDTO anomaly = new RegionAnomalyDTO();
        anomaly.setId(1L);
        anomaly.setRegionCode("440000");
        anomaly.setRegionName("广东省");
        anomaly.setAnomalyType("SALES_SURGE");
        anomaly.setAnomalyDescription("销售额异常增长 200%");
        anomaly.setAnomalyValue(BigDecimal.valueOf(2000000));
        anomaly.setExpectedValue(BigDecimal.valueOf(1000000));
        anomaly.setDeviationRate(BigDecimal.valueOf(1.0));
        anomaly.setIsHandled(false);
        anomaly.setDetectedTime(java.time.LocalDateTime.now());
        testRegionAnomalies.add(anomaly);

        testDrillDownResult = new HashMap<>();
        testDrillDownResult.put("regionCode", "110000");
        testDrillDownResult.put("regionName", "北京市");
        testDrillDownResult.put("gmv", BigDecimal.valueOf(1000000));
        testDrillDownResult.put("orderCount", 5000);
        testDrillDownResult.put("cities", Arrays.asList("北京市", "通州区", "海淀区"));

        testHeatmapData = new ArrayList<>();
        RegionHeatmapDTO heatmap = new RegionHeatmapDTO();
        heatmap.setRegionCode("110000");
        heatmap.setRegionName("北京市");
        heatmap.setValue(BigDecimal.valueOf(1000000));
        heatmap.setColor("#FF0000");
        testHeatmapData.add(heatmap);
    }

    @Test
    @DisplayName("获取区域统计数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionStats_Success() throws Exception {
        when(biRegionService.getRegionStats(anyString(), anyString(), anyString()))
                .thenReturn(testRegionStats);

        mockMvc.perform(get("/api/admin/bi/regions/stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].regionCode").value("110000"))
                .andExpect(jsonPath("$.data[0].regionName").value("北京市"))
                .andExpect(jsonPath("$.data[0].gmv").value(1000000))
                .andExpect(jsonPath("$.data[0].orderCount").value(5000));
    }

    @Test
    @DisplayName("获取区域统计数据 - 指定日期范围")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionStats_WithDateRange() throws Exception {
        when(biRegionService.getRegionStats(anyString(), anyString(), eq("province")))
                .thenReturn(testRegionStats);

        mockMvc.perform(get("/api/admin/bi/regions/stats")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-01-31")
                        .param("regionLevel", "province")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("获取区域统计数据 - 城市层级")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionStats_CityLevel() throws Exception {
        List<RegionStatsDTO> cityStats = new ArrayList<>();
        RegionStatsDTO cityStat = new RegionStatsDTO();
        cityStat.setRegionCode("110100");
        cityStat.setRegionName("北京市");
        cityStat.setRegionLevel("city");
        cityStats.add(cityStat);

        when(biRegionService.getRegionStats(anyString(), anyString(), eq("city")))
                .thenReturn(cityStats);

        mockMvc.perform(get("/api/admin/bi/regions/stats")
                        .param("regionLevel", "city")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data[0].regionLevel").value("city"));
    }

    @Test
    @DisplayName("获取区域统计数据 - 区域层级")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionStats_DistrictLevel() throws Exception {
        when(biRegionService.getRegionStats(anyString(), anyString(), eq("district")))
                .thenReturn(new ArrayList<>());

        mockMvc.perform(get("/api/admin/bi/regions/stats")
                        .param("regionLevel", "district")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("获取区域异常数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionAnomalies_Success() throws Exception {
        when(biRegionService.getRegionAnomalies(anyString(), anyString(), anyString(), anyBoolean()))
                .thenReturn(testRegionAnomalies);

        mockMvc.perform(get("/api/admin/bi/regions/anomalies")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].id").value(1))
                .andExpect(jsonPath("$.data[0].regionCode").value("440000"))
                .andExpect(jsonPath("$.data[0].regionName").value("广东省"))
                .andExpect(jsonPath("$.data[0].anomalyType").value("SALES_SURGE"))
                .andExpect(jsonPath("$.data[0].isHandled").value(false));
    }

    @Test
    @DisplayName("获取区域异常数据 - 指定日期范围")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionAnomalies_WithDateRange() throws Exception {
        when(biRegionService.getRegionAnomalies(anyString(), anyString(), anyString(), anyBoolean()))
                .thenReturn(testRegionAnomalies);

        mockMvc.perform(get("/api/admin/bi/regions/anomalies")
                        .param("startDate", "2024-01-01")
                        .param("endDate", "2024-01-31")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("获取区域异常数据 - 按区域代码筛选")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionAnomalies_ByRegionCode() throws Exception {
        List<RegionAnomalyDTO> filteredList = new ArrayList<>();
        RegionAnomalyDTO anomaly = new RegionAnomalyDTO();
        anomaly.setRegionCode("440000");
        filteredList.add(anomaly);

        when(biRegionService.getRegionAnomalies(anyString(), anyString(), eq("440000"), anyBoolean()))
                .thenReturn(filteredList);

        mockMvc.perform(get("/api/admin/bi/regions/anomalies")
                        .param("regionCode", "440000")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data[0].regionCode").value("440000"));
    }

    @Test
    @DisplayName("获取区域异常数据 - 按处理状态筛选")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionAnomalies_ByHandledStatus() throws Exception {
        List<RegionAnomalyDTO> handledList = new ArrayList<>();
        RegionAnomalyDTO handled = new RegionAnomalyDTO();
        handled.setIsHandled(true);
        handledList.add(handled);

        when(biRegionService.getRegionAnomalies(anyString(), anyString(), anyString(), eq(true)))
                .thenReturn(handledList);

        mockMvc.perform(get("/api/admin/bi/regions/anomalies")
                        .param("isHandled", "true")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data[0].isHandled").value(true));
    }

    @Test
    @DisplayName("区域下钻查询 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionDrillDown_Success() throws Exception {
        RegionDrillDownDTO drillDownDTO = new RegionDrillDownDTO();
        drillDownDTO.setRegionCode("110000");
        drillDownDTO.setRegionLevel("province");
        drillDownDTO.setMetrics(Arrays.asList("gmv", "orders", "users"));

        when(biRegionService.getRegionDrillDown(any(RegionDrillDownDTO.class)))
                .thenReturn(testDrillDownResult);

        mockMvc.perform(post("/api/admin/bi/regions/drill-down")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"regionCode\":\"110000\",\"regionLevel\":\"province\",\"metrics\":[\"gmv\",\"orders\",\"users\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.regionCode").value("110000"))
                .andExpect(jsonPath("$.data.regionName").value("北京市"))
                .andExpect(jsonPath("$.data.gmv").value(1000000))
                .andExpect(jsonPath("$.data.orderCount").value(5000))
                .andExpect(jsonPath("$.data.cities").isArray());
    }

    @Test
    @DisplayName("区域下钻查询 - 区域代码为空")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionDrillDown_EmptyRegionCode() throws Exception {
        mockMvc.perform(post("/api/admin/bi/regions/drill-down")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"regionCode\":\"\",\"regionLevel\":\"province\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500))
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    @DisplayName("获取热力图数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetHeatmapData_Success() throws Exception {
        when(biRegionService.getHeatmapData(anyString(), anyString(), anyString()))
                .thenReturn(testHeatmapData);

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].regionCode").value("110000"))
                .andExpect(jsonPath("$.data[0].regionName").value("北京市"))
                .andExpect(jsonPath("$.data[0].value").value(1000000))
                .andExpect(jsonPath("$.data[0].color").value("#FF0000"));
    }

    @Test
    @DisplayName("获取热力图数据 - 指定日期")
    @WithMockUser(roles = "ADMIN")
    void testGetHeatmapData_WithDate() throws Exception {
        when(biRegionService.getHeatmapData(eq("2024-01-15"), anyString(), anyString()))
                .thenReturn(testHeatmapData);

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .param("date", "2024-01-15")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("获取热力图数据 - 订单指标")
    @WithMockUser(roles = "ADMIN")
    void testGetHeatmapData_OrderMetric() throws Exception {
        List<RegionHeatmapDTO> orderHeatmap = new ArrayList<>();
        RegionHeatmapDTO orderData = new RegionHeatmapDTO();
        orderData.setRegionCode("110000");
        orderData.setValue(BigDecimal.valueOf(5000));
        orderHeatmap.add(orderData);

        when(biRegionService.getHeatmapData(anyString(), eq("order"), anyString()))
                .thenReturn(orderHeatmap);

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .param("metricType", "order")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data[0].value").value(5000));
    }

    @Test
    @DisplayName("获取热力图数据 - 用户指标")
    @WithMockUser(roles = "ADMIN")
    void testGetHeatmapData_UserMetric() throws Exception {
        List<RegionHeatmapDTO> userHeatmap = new ArrayList<>();
        RegionHeatmapDTO userData = new RegionHeatmapDTO();
        userData.setRegionCode("110000");
        userData.setValue(BigDecimal.valueOf(3000));
        userHeatmap.add(userData);

        when(biRegionService.getHeatmapData(anyString(), eq("user"), anyString()))
                .thenReturn(userHeatmap);

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .param("metricType", "user")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data[0].value").value(3000));
    }

    @Test
    @DisplayName("获取热力图数据 - 商家指标")
    @WithMockUser(roles = "ADMIN")
    void testGetHeatmapData_MerchantMetric() throws Exception {
        List<RegionHeatmapDTO> merchantHeatmap = new ArrayList<>();
        RegionHeatmapDTO merchantData = new RegionHeatmapDTO();
        merchantData.setRegionCode("110000");
        merchantData.setValue(BigDecimal.valueOf(200));
        merchantHeatmap.add(merchantData);

        when(biRegionService.getHeatmapData(anyString(), eq("merchant"), anyString()))
                .thenReturn(merchantHeatmap);

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .param("metricType", "merchant")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data[0].value").value(200));
    }

    @Test
    @DisplayName("获取热力图数据 - 城市层级")
    @WithMockUser(roles = "ADMIN")
    void testGetHeatmapData_CityLevel() throws Exception {
        when(biRegionService.getHeatmapData(anyString(), anyString(), eq("city")))
                .thenReturn(testHeatmapData);

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .param("regionLevel", "city")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("检测区域异常 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testDetectRegionAnomalies_Success() throws Exception {
        doNothing().when(biRegionService).detectRegionAnomalies(anyString());

        mockMvc.perform(post("/api/admin/bi/regions/anomalies/detect")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.message").value("区域异常检测已完成"))
                .andExpect(jsonPath("$.data.detectDate").exists())
                .andExpect(jsonPath("$.data.timestamp").exists());
    }

    @Test
    @DisplayName("检测区域异常 - 指定日期")
    @WithMockUser(roles = "ADMIN")
    void testDetectRegionAnomalies_WithDate() throws Exception {
        doNothing().when(biRegionService).detectRegionAnomalies("2024-01-15");

        mockMvc.perform(post("/api/admin/bi/regions/anomalies/detect")
                        .param("date", "2024-01-15")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.detectDate").value("2024-01-15"));
    }

    @Test
    @DisplayName("刷新区域缓存 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testRefreshRegionCache_Success() throws Exception {
        doNothing().when(biRegionService).refreshRegionCache();

        mockMvc.perform(post("/api/admin/bi/regions/cache/refresh")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").value("区域缓存刷新成功"));
    }

    @Test
    @DisplayName("获取区域统计 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetRegionStats_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/regions/stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取区域异常 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetRegionAnomalies_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/regions/anomalies")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("区域下钻 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetRegionDrillDown_NoPermission() throws Exception {
        mockMvc.perform(post("/api/admin/bi/regions/drill-down")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"regionCode\":\"110000\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取热力图 - 无权限")
    @WithMockUser(roles = "USER")
    void testGetHeatmapData_NoPermission() throws Exception {
        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("检测区域异常 - 无权限")
    @WithMockUser(roles = "USER")
    void testDetectRegionAnomalies_NoPermission() throws Exception {
        mockMvc.perform(post("/api/admin/bi/regions/anomalies/detect")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("刷新区域缓存 - 无权限")
    @WithMockUser(roles = "USER")
    void testRefreshRegionCache_NoPermission() throws Exception {
        mockMvc.perform(post("/api/admin/bi/regions/cache/refresh")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取区域统计 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionStats_ServiceError() throws Exception {
        when(biRegionService.getRegionStats(anyString(), anyString(), anyString()))
                .thenThrow(new RuntimeException("查询失败"));

        mockMvc.perform(get("/api/admin/bi/regions/stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500))
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    @DisplayName("获取区域异常 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionAnomalies_ServiceError() throws Exception {
        when(biRegionService.getRegionAnomalies(anyString(), anyString(), anyString(), anyBoolean()))
                .thenThrow(new RuntimeException("检测失败"));

        mockMvc.perform(get("/api/admin/bi/regions/anomalies")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("区域下钻 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetRegionDrillDown_ServiceError() throws Exception {
        when(biRegionService.getRegionDrillDown(any(RegionDrillDownDTO.class)))
                .thenThrow(new RuntimeException("下钻失败"));

        mockMvc.perform(post("/api/admin/bi/regions/drill-down")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"regionCode\":\"110000\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("获取热力图 - 服务异常")
    @WithMockUser(roles = "ADMIN")
    void testGetHeatmapData_ServiceError() throws Exception {
        when(biRegionService.getHeatmapData(anyString(), anyString(), anyString()))
                .thenThrow(new RuntimeException("生成失败"));

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("验证区域统计响应格式")
    @WithMockUser(roles = "ADMIN")
    void testRegionStats_ResponseFormat() throws Exception {
        when(biRegionService.getRegionStats(anyString(), anyString(), anyString()))
                .thenReturn(testRegionStats);

        mockMvc.perform(get("/api/admin/bi/regions/stats")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].regionCode").exists())
                .andExpect(jsonPath("$.data[0].regionName").exists())
                .andExpect(jsonPath("$.data[0].regionLevel").exists())
                .andExpect(jsonPath("$.data[0].gmv").exists())
                .andExpect(jsonPath("$.data[0].orderCount").exists())
                .andExpect(jsonPath("$.data[0].userCount").exists())
                .andExpect(jsonPath("$.data[0].merchantCount").exists());
    }

    @Test
    @DisplayName("验证区域异常响应格式")
    @WithMockUser(roles = "ADMIN")
    void testRegionAnomalies_ResponseFormat() throws Exception {
        when(biRegionService.getRegionAnomalies(anyString(), anyString(), anyString(), anyBoolean()))
                .thenReturn(testRegionAnomalies);

        mockMvc.perform(get("/api/admin/bi/regions/anomalies")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].id").exists())
                .andExpect(jsonPath("$.data[0].regionCode").exists())
                .andExpect(jsonPath("$.data[0].anomalyType").exists())
                .andExpect(jsonPath("$.data[0].isHandled").exists())
                .andExpect(jsonPath("$.data[0].detectedTime").exists());
    }

    @Test
    @DisplayName("验证区域下钻响应格式")
    @WithMockUser(roles = "ADMIN")
    void testRegionDrillDown_ResponseFormat() throws Exception {
        when(biRegionService.getRegionDrillDown(any(RegionDrillDownDTO.class)))
                .thenReturn(testDrillDownResult);

        mockMvc.perform(post("/api/admin/bi/regions/drill-down")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"regionCode\":\"110000\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.regionCode").exists())
                .andExpect(jsonPath("$.data.regionName").exists())
                .andExpect(jsonPath("$.data.gmv").exists())
                .andExpect(jsonPath("$.data.orderCount").exists());
    }

    @Test
    @DisplayName("验证热力图响应格式")
    @WithMockUser(roles = "ADMIN")
    void testHeatmapData_ResponseFormat() throws Exception {
        when(biRegionService.getHeatmapData(anyString(), anyString(), anyString()))
                .thenReturn(testHeatmapData);

        mockMvc.perform(get("/api/admin/bi/regions/heatmap")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data[0].regionCode").exists())
                .andExpect(jsonPath("$.data[0].regionName").exists())
                .andExpect(jsonPath("$.data[0].value").exists())
                .andExpect(jsonPath("$.data[0].color").exists());
    }
}
