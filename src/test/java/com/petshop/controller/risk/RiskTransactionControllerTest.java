package com.petshop.controller.api.risk;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.request.RiskTransactionHandleRequest;
import com.petshop.dto.response.ApiResponse;
import com.petshop.entity.risk.RiskTransaction;
import com.petshop.service.risk.RiskTransactionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.doNothing;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 交易风控 Controller 单元测试
 *
 * @author Petshop
 * @since 2026-04-26
 */
@WebMvcTest(RiskTransactionController.class)
@DisplayName("交易风控 Controller 测试")
class RiskTransactionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private RiskTransactionService riskTransactionService;

    private RiskTransaction testRiskTransaction;
    private RiskTransactionHandleRequest handleRequest;

    @BeforeEach
    void setUp() {
        testRiskTransaction = new RiskTransaction();
        testRiskTransaction.setId(1L);
        testRiskTransaction.setTransactionId("TXN001");
        testRiskTransaction.setUserId(100);
        testRiskTransaction.setMerchantId(200);
        testRiskTransaction.setRiskType("fraud");
        testRiskTransaction.setRiskLevel("high");
        testRiskTransaction.setRiskAmount(1000.0);
        testRiskTransaction.setHandleStatus("pending");

        handleRequest = new RiskTransactionHandleRequest();
        handleRequest.setId(1L);
        handleRequest.setHandleType("mark_as_normal");
        handleRequest.setRemark("测试处理");
    }

    @Test
    @DisplayName("获取交易风险列表 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testGetList_Success() throws Exception {
        // Given
        List<RiskTransaction> transactions = new ArrayList<>();
        transactions.add(testRiskTransaction);
        
        given(riskTransactionService.getList(any())).willReturn(transactions);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/list")
                .param("page", "1")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取交易风险列表 - 带筛选条件")
    @WithMockUser(roles = {"ADMIN"})
    void testGetList_WithFilters() throws Exception {
        // Given
        List<RiskTransaction> transactions = new ArrayList<>();
        transactions.add(testRiskTransaction);
        
        given(riskTransactionService.getList(any())).willReturn(transactions);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/list")
                .param("page", "1")
                .param("size", "10")
                .param("riskType", "fraud")
                .param("riskLevel", "high")
                .param("handleStatus", "pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取交易风险详情 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testGetDetail_Success() throws Exception {
        // Given
        given(riskTransactionService.getDetail(anyLong())).willReturn(testRiskTransaction);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/{id}", 1L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.transactionId").value("TXN001"));
    }

    @Test
    @DisplayName("获取交易风险详情 - 记录不存在")
    @WithMockUser(roles = {"ADMIN"})
    void testGetDetail_NotFound() throws Exception {
        // Given
        given(riskTransactionService.getDetail(anyLong())).willReturn(null);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/{id}", 999L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("处理交易风险 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testHandleRisk_Success() throws Exception {
        // Given
        doNothing().when(riskTransactionService).handleRisk(any(RiskTransactionHandleRequest.class));

        // When & Then
        mockMvc.perform(post("/api/admin/risk/transactions/handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(handleRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.message").value("处理成功"));
    }

    @Test
    @DisplayName("处理交易风险 - 验证失败")
    @WithMockUser(roles = {"ADMIN"})
    void testHandleRisk_ValidationFailed() throws Exception {
        // Given
        RiskTransactionHandleRequest invalidRequest = new RiskTransactionHandleRequest();
        invalidRequest.setId(null);

        // When & Then
        mockMvc.perform(post("/api/admin/risk/transactions/handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("获取刷单检测列表 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testGetBrushList_Success() throws Exception {
        // Given
        List<RiskTransaction> transactions = new ArrayList<>();
        transactions.add(testRiskTransaction);
        
        given(riskTransactionService.getBrushList(anyInt(), anyInt(), anyString(), anyString(), anyString()))
                .willReturn(transactions);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/brush-list")
                .param("page", "1")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取恶意订单列表 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testGetMaliciousList_Success() throws Exception {
        // Given
        List<RiskTransaction> transactions = new ArrayList<>();
        transactions.add(testRiskTransaction);
        
        given(riskTransactionService.getMaliciousList(anyInt(), anyInt(), anyString(), anyString()))
                .willReturn(transactions);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/malicious-list")
                .param("page", "1")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取交易预警列表 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testGetWarningList_Success() throws Exception {
        // Given
        List<RiskTransaction> transactions = new ArrayList<>();
        transactions.add(testRiskTransaction);
        
        given(riskTransactionService.getWarningList(anyInt(), anyInt(), anyString(), anyString()))
                .willReturn(transactions);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/warning-list")
                .param("page", "1")
                .param("size", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取交易风险统计 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testGetStatistics_Success() throws Exception {
        // Given
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("total", 100L);
        statistics.put("pending", 20L);
        statistics.put("handled", 80L);
        
        given(riskTransactionService.getStatistics(anyString(), anyString())).willReturn(statistics);

        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/statistics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.total").value(100));
    }

    @Test
    @DisplayName("批量处理交易风险 - 成功")
    @WithMockUser(roles = {"ADMIN"})
    void testBatchHandleRisk_Success() throws Exception {
        // Given
        List<Long> ids = List.of(1L, 2L, 3L);
        doNothing().when(riskTransactionService).batchHandleRisk(anyList(), anyString(), anyString());

        // When & Then
        mockMvc.perform(post("/api/admin/risk/transactions/batch-handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(ids))
                .param("handleType", "mark_as_normal")
                .param("handleRemark", "批量处理"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.message").value("批量处理成功"));
    }

    @Test
    @DisplayName("批量处理交易风险 - 空 ID 列表")
    @WithMockUser(roles = {"ADMIN"})
    void testBatchHandleRisk_EmptyIds() throws Exception {
        // Given
        List<Long> emptyIds = new ArrayList<>();
        doNothing().when(riskTransactionService).batchHandleRisk(anyList(), anyString(), anyString());

        // When & Then
        mockMvc.perform(post("/api/admin/risk/transactions/batch-handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(emptyIds))
                .param("handleType", "mark_as_normal"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("无权访问 - 未授权")
    void testGetList_Unauthorized() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/list"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("无权访问 - 禁止访问")
    @WithMockUser(roles = {"USER"})
    void testGetList_Forbidden() throws Exception {
        // When & Then
        mockMvc.perform(get("/api/admin/risk/transactions/list"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("获取交易风险列表 - 分页参数边界值")
    @WithMockUser(roles = {"ADMIN"})
    void testGetList_BoundaryValues() throws Exception {
        // Given
        List<RiskTransaction> transactions = new ArrayList<>();
        given(riskTransactionService.getList(any())).willReturn(transactions);

        // When & Then - 最小页码
        mockMvc.perform(get("/api/admin/risk/transactions/list")
                .param("page", "1")
                .param("size", "1"))
                .andExpect(status().isOk());

        // When & Then - 最大页码
        mockMvc.perform(get("/api/admin/risk/transactions/list")
                .param("page", "1000")
                .param("size", "100"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("处理交易风险 - 不同处理类型")
    @WithMockUser(roles = {"ADMIN"})
    void testHandleRisk_DifferentHandleTypes() throws Exception {
        // Given
        doNothing().when(riskTransactionService).handleRisk(any(RiskTransactionHandleRequest.class));

        // Test mark_as_normal
        handleRequest.setHandleType("mark_as_normal");
        mockMvc.perform(post("/api/admin/risk/transactions/handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(handleRequest)))
                .andExpect(status().isOk());

        // Test freeze_account
        handleRequest.setHandleType("freeze_account");
        mockMvc.perform(post("/api/admin/risk/transactions/handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(handleRequest)))
                .andExpect(status().isOk());

        // Test cancel_order
        handleRequest.setHandleType("cancel_order");
        mockMvc.perform(post("/api/admin/risk/transactions/handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(handleRequest)))
                .andExpect(status().isOk());
    }
}
