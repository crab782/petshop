package com.petshop.erp.finance;

import com.petshop.entity.CommissionSettlement;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("佣金结算管理 API 测试")
class CommissionSettlementApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建佣金结算记录 - 成功")
    void testCreateCommissionSettlement_Success() throws Exception {
        CommissionSettlement settlement = createTestSettlement();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/commission-settlement/create")
                .content(asJsonString(settlement)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询佣金结算列表 - 成功")
    void testGetCommissionSettlementList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按商家 ID 筛选佣金结算 - 成功")
    void testGetCommissionSettlementList_ByMerchantId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/list")
                .param("merchantId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按结算状态筛选 - 成功")
    void testGetCommissionSettlementList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/list")
                .param("settlementStatus", "PENDING")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询佣金结算详情 - 成功")
    void testGetCommissionSettlementDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核佣金结算 - 成功")
    void testApproveCommissionSettlement_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/commission-settlement/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("驳回佣金结算 - 成功")
    void testRejectCommissionSettlement_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/commission-settlement/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("确认打款 - 成功")
    void testConfirmPayment_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/commission-settlement/{id}/payment", testId)
                .param("paymentNo", "PAY001")
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待结算佣金 - 成功")
    void testGetPendingSettlements_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计佣金总额 - 成功")
    void testGetTotalCommission_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/statistics/total"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计商家佣金排行 - 成功")
    void testGetMerchantCommissionRanking_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/statistics/merchant-ranking"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("查询佣金结算趋势 - 成功")
    void testGetCommissionTrend_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/commission-settlement/trend")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-12-31"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private CommissionSettlement createTestSettlement() {
        CommissionSettlement settlement = new CommissionSettlement();
        settlement.setSettlementNo("SETTLE001");
        settlement.setMerchantId(1L);
        settlement.setAmount(BigDecimal.valueOf(5000));
        settlement.setCommissionRate(BigDecimal.valueOf(0.1));
        settlement.setSettlementStatus("PENDING");
        settlement.setSettlementTime(LocalDateTime.now());
        
        return settlement;
    }
}
