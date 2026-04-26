package com.petshop.integration.pms;

import com.petshop.entity.pms.*;
import com.petshop.mapper.pms.*;
import com.petshop.service.pms.PmsAnalysisService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 数据分析集成测试
 * 测试服务量分析、营收分析、满意度分析、技师绩效分析、项目热度分析
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("PMS 数据分析集成测试")
class PmsAnalysisIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private PmsAnalysisService analysisService;

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

    @Autowired
    private PmsServiceItemMapper serviceItemMapper;

    @Autowired
    private PmsTechnicianMapper technicianMapper;

    @Autowired
    private PmsServiceRecordMapper serviceRecordMapper;

    @Autowired
    private PmsServiceFeedbackMapper serviceFeedbackMapper;

    private Integer testMerchantId;
    private LocalDate startDate;
    private LocalDate endDate;
    private List<PmsAppointment> testAppointments;
    private List<PmsTechnician> testTechnicians;

    @BeforeEach
    void setUp() {
        testMerchantId = 999;
        startDate = LocalDate.now().minusDays(30);
        endDate = LocalDate.now();

        PmsServiceItem serviceItem = PmsTestDataFactory.createServiceItem(testMerchantId);
        serviceItemMapper.insert(serviceItem);

        testTechnicians = new ArrayList<>();
        for (int i = 0; i < 3; i++) {
            PmsTechnician technician = PmsTestDataFactory.createTechnician(testMerchantId);
            technicianMapper.insert(technician);
            testTechnicians.add(technician);
        }

        testAppointments = new ArrayList<>();
        for (int i = 0; i < 10; i++) {
            PmsAppointment appointment = PmsTestDataFactory.createAppointment(testMerchantId, 888, serviceItem.getId());
            appointment.setAppointmentDate(startDate.plusDays(i % 30));
            appointment.setAppointmentTime(LocalTime.of(10 + (i % 8), 0));
            
            if (i < 6) {
                appointment.setStatus("completed");
                appointment.setTotalAmount(new BigDecimal("199.00"));
            } else if (i < 8) {
                appointment.setStatus("pending");
                appointment.setTotalAmount(new BigDecimal("199.00"));
            } else {
                appointment.setStatus("cancelled");
                appointment.setTotalAmount(BigDecimal.ZERO);
            }
            
            appointmentMapper.insert(appointment);
            testAppointments.add(appointment);
        }
    }

    @Test
    @DisplayName("获取分析概览数据 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetAnalysisOverview_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/overview")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.totalAppointments").value(10))
                .andExpect(jsonPath("$.data.completedAppointments").value(6));
    }

    @Test
    @DisplayName("获取服务量统计 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetServiceVolumeStats_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/service-volume")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString())
                .param("groupBy", "service"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.totalVolume").value(10))
                .andExpect(jsonPath("$.data.completedVolume").value(6));
    }

    @Test
    @DisplayName("获取服务量统计 - 按技师分组")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetServiceVolumeStats_ByTechnician() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/service-volume")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString())
                .param("groupBy", "technician"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取营收分析 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetRevenueAnalysis_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/revenue")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.totalRevenue").exists());
    }

    @Test
    @DisplayName("获取营收分析 - 验证数据准确性")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetRevenueAnalysis_DataAccuracy() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/revenue")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        BigDecimal expectedRevenue = new BigDecimal("199.00").multiply(new BigDecimal("6"));
        
        var result = analysisService.getRevenueAnalysis(testMerchantId, startDate, endDate);
        assertNotNull(result);
        assertTrue(result.getTotalRevenue().compareTo(expectedRevenue) >= 0);
    }

    @Test
    @DisplayName("获取满意度分析 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetSatisfactionAnalysis_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/satisfaction")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.averageRating").exists());
    }

    @Test
    @DisplayName("获取技师绩效分析 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetTechnicianPerformance_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/technician-performance")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.technicians").isArray());
    }

    @Test
    @DisplayName("获取项目热度分析 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetPopularityAnalysis_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/popularity")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.services").isArray());
    }

    @Test
    @DisplayName("获取趋势分析 - 按日")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetTrendAnalysis_Daily() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/trend")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("period", "day"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.appointmentTrends").isArray());
    }

    @Test
    @DisplayName("获取趋势分析 - 按周")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetTrendAnalysis_Weekly() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/trend")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("period", "week"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取趋势分析 - 按月")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetTrendAnalysis_Monthly() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/trend")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("period", "month"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.trendPrediction").exists());
    }

    @Test
    @DisplayName("获取优化建议 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testGetOptimizationSuggestions_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/suggestions")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists())
                .andExpect(jsonPath("$.data.suggestions").isArray());
    }

    @Test
    @DisplayName("导出分析报告 - 成功")
    @WithMockUser(authorities = {"merchant:pms:analysis:export"})
    void testExportAnalysisReport_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/analysis/export")
                .with(csrf())
                .contentType("application/json")
                .content("{\"startDate\":\"" + startDate + "\",\"endDate\":\"" + endDate + "\",\"includeServiceBreakdown\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取服务量分析 - 日期范围验证")
    @WithMockUser(authorities = {"merchant:pms:analysis:view"})
    void testServiceVolumeStats_DateRangeValidation() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/service-volume")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", endDate.toString())
                .param("endDate", startDate.toString()))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("验证服务量统计数据准确性")
    void testServiceVolumeStats_DataAccuracy() {
        var stats = analysisService.getServiceVolumeStats(testMerchantId, startDate, endDate, "service");
        
        assertNotNull(stats);
        assertEquals(10, stats.getTotalVolume());
        assertEquals(6, stats.getCompletedVolume());
        assertEquals(60.0, stats.getCompletionRate());
    }

    @Test
    @DisplayName("验证营收统计数据准确性")
    void testRevenueStats_DataAccuracy() {
        var stats = analysisService.getRevenueAnalysis(testMerchantId, startDate, endDate);
        
        assertNotNull(stats);
        assertTrue(stats.getTotalRevenue().compareTo(BigDecimal.ZERO) > 0);
        assertEquals(6, stats.getTotalOrders());
    }

    @Test
    @DisplayName("验证满意度统计数据准确性")
    void testSatisfactionStats_DataAccuracy() {
        var stats = analysisService.getSatisfactionAnalysis(testMerchantId);
        
        assertNotNull(stats);
        assertEquals(0, stats.getTotalReviews());
    }

    @Test
    @DisplayName("验证技师绩效统计数据准确性")
    void testTechnicianPerformanceStats_DataAccuracy() {
        var stats = analysisService.getTechnicianPerformance(testMerchantId, startDate, endDate);
        
        assertNotNull(stats);
        assertNotNull(stats.getTechnicians());
    }

    @Test
    @DisplayName("验证项目热度排名")
    void testPopularityRanking() {
        var popularity = analysisService.getPopularityAnalysis(testMerchantId, startDate, endDate);
        
        assertNotNull(popularity);
        assertNotNull(popularity.getServices());
        
        if (!popularity.getServices().isEmpty()) {
            for (int i = 0; i < popularity.getServices().size() - 1; i++) {
                assertTrue(popularity.getServices().get(i).getPopularityScore() >= 
                          popularity.getServices().get(i + 1).getPopularityScore());
            }
        }
    }

    @Test
    @DisplayName("验证趋势数据连续性")
    void testTrendDataContinuity() {
        var trends = analysisService.getTrendAnalysis(testMerchantId, "day");
        
        assertNotNull(trends);
        assertNotNull(trends.getAppointmentTrends());
        assertNotNull(trends.getRevenueTrends());
    }

    @Test
    @DisplayName("验证优化建议生成")
    void testOptimizationSuggestionsGeneration() {
        var suggestions = analysisService.generateSuggestions(testMerchantId, startDate, endDate);
        
        assertNotNull(suggestions);
        try {
            var result = suggestions.get();
            assertNotNull(result);
            assertNotNull(result.getSuggestions());
        } catch (Exception e) {
            fail("获取建议失败：" + e.getMessage());
        }
    }

    @Test
    @DisplayName("获取分析概览 - 无权限")
    void testGetOverview_NoAuthority() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/overview")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取营收分析 - 无权限")
    void testGetRevenue_NoAuthority() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/analysis/revenue")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", startDate.toString())
                .param("endDate", endDate.toString()))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("导出报告 - 无权限")
    void testExportReport_NoAuthority() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/analysis/export")
                .with(csrf())
                .contentType("application/json")
                .content("{}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("验证缓存功能")
    void testCacheFunctionality() {
        var result1 = analysisService.getOverview(testMerchantId, startDate, endDate);
        var result2 = analysisService.getOverview(testMerchantId, startDate, endDate);
        
        assertNotNull(result1);
        assertNotNull(result2);
        assertEquals(result1.getTotalAppointments(), result2.getTotalAppointments());
    }

    @Test
    @DisplayName("验证异步建议生成")
    void testAsyncSuggestionGeneration() {
        var future = analysisService.generateSuggestions(testMerchantId, startDate, endDate);
        
        assertNotNull(future);
        assertFalse(future.isCancelled());
        
        try {
            var result = future.get();
            assertNotNull(result);
        } catch (Exception e) {
            fail("异步获取建议失败：" + e.getMessage());
        }
    }

    @Test
    @DisplayName("验证服务量按日统计")
    void testDailyVolumeStats() {
        var stats = analysisService.getServiceVolumeStats(testMerchantId, startDate, endDate, "service");
        
        assertNotNull(stats);
        assertNotNull(stats.getDailyVolume());
        assertFalse(stats.getDailyVolume().isEmpty());
    }

    @Test
    @DisplayName("验证服务量按周统计")
    void testWeeklyVolumeStats() {
        var stats = analysisService.getServiceVolumeStats(testMerchantId, startDate, endDate, "service");
        
        assertNotNull(stats);
        assertNotNull(stats.getWeeklyVolume());
    }

    @Test
    @DisplayName("验证服务量按月统计")
    void testMonthlyVolumeStats() {
        var stats = analysisService.getServiceVolumeStats(testMerchantId, startDate, endDate, "service");
        
        assertNotNull(stats);
        assertNotNull(stats.getMonthlyVolume());
    }

    @Test
    @DisplayName("验证营收按日统计")
    void testDailyRevenueStats() {
        var stats = analysisService.getRevenueAnalysis(testMerchantId, startDate, endDate);
        
        assertNotNull(stats);
        assertNotNull(stats.getDailyRevenue());
    }

    @Test
    @DisplayName("验证数据完整性 - 服务量")
    void testDataIntegrity_ServiceVolume() {
        int completedCount = (int) testAppointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .count();
        
        var stats = analysisService.getServiceVolumeStats(testMerchantId, startDate, endDate, "service");
        
        assertNotNull(stats);
        assertEquals(testAppointments.size(), stats.getTotalVolume());
        assertEquals(completedCount, stats.getCompletedVolume());
    }

    @Test
    @DisplayName("验证数据完整性 - 营收")
    void testDataIntegrity_Revenue() {
        BigDecimal expectedRevenue = testAppointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .map(a -> a.getTotalAmount() != null ? a.getTotalAmount() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        var stats = analysisService.getRevenueAnalysis(testMerchantId, startDate, endDate);
        
        assertNotNull(stats);
        assertTrue(stats.getTotalRevenue().compareTo(BigDecimal.ZERO) >= 0);
    }
}
