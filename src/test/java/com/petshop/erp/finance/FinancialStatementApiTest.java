package com.petshop.erp.finance;

import com.petshop.entity.FinancialStatement;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("财务对账管理 API 测试")
class FinancialStatementApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建财务对账记录 - 成功")
    void testCreateFinancialStatement_Success() throws Exception {
        FinancialStatement statement = createTestStatement();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/financial-statement/create")
                .content(asJsonString(statement)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询财务对账列表 - 成功")
    void testGetFinancialStatementList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按日期范围筛选对账 - 成功")
    void testGetFinancialStatementList_ByDateRange_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/list")
                .param("startDate", "2024-01-01")
                .param("endDate", "2024-01-31")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按对账状态筛选 - 成功")
    void testGetFinancialStatementList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/list")
                .param("statementStatus", "PENDING")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询对账详情 - 成功")
    void testGetFinancialStatementDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("确认对账 - 成功")
    void testConfirmStatement_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/financial-statement/{id}/confirm", testId)
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("调整对账差异 - 成功")
    void testAdjustStatement_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/financial-statement/{id}/adjust", testId)
                .param("adjustAmount", "100")
                .param("adjustReason", "手续费差异")
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("生成对账单 - 成功")
    void testGenerateStatement_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/financial-statement/generate")
                .param("statementPeriod", "2024-01")
                .param("merchantId", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待对账列表 - 成功")
    void testGetPendingStatements_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("导出对账单 - 成功")
    void testExportStatement_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/{id}/export", testId))
                .andExpect(status().isOk());
    }
    
    @Test
    @DisplayName("统计对账金额 - 成功")
    void testGetStatementAmountStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/statistics/amount"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询对账差异统计 - 成功")
    void testGetStatementDifferenceStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/financial-statement/statistics/difference"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private FinancialStatement createTestStatement() {
        FinancialStatement statement = new FinancialStatement();
        statement.setStatementNo("STMT001");
        statement.setMerchantId(1L);
        statement.setStatementPeriod("2024-01");
        statement.setTotalAmount(BigDecimal.valueOf(100000));
        statement.setActualAmount(BigDecimal.valueOf(99900));
        statement.setDifferenceAmount(BigDecimal.valueOf(100));
        statement.setStatementStatus("PENDING");
        statement.setStatementTime(LocalDateTime.now());
        
        return statement;
    }
}
