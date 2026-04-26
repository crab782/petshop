package com.petshop.erp.finance;

import com.petshop.entity.DepositManagement;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("保证金管理 API 测试")
class DepositManagementApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建保证金记录 - 成功")
    void testCreateDeposit_Success() throws Exception {
        DepositManagement deposit = createTestDeposit();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/deposit-management/create")
                .content(asJsonString(deposit)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询保证金列表 - 成功")
    void testGetDepositList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/deposit-management/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按商家 ID 筛选保证金 - 成功")
    void testGetDepositList_ByMerchantId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/deposit-management/list")
                .param("merchantId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询保证金详情 - 成功")
    void testGetDepositDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/deposit-management/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("充值保证金 - 成功")
    void testRechargeDeposit_Success() throws Exception {
        Long merchantId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/deposit-management/merchant/{merchantId}/recharge", merchantId)
                .param("amount", "10000")
                .param("paymentMethod", "ONLINE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("退还保证金 - 成功")
    void testRefundDeposit_Success() throws Exception {
        Long merchantId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/deposit-management/merchant/{merchantId}/refund", merchantId)
                .param("amount", "5000")
                .param("reason", "店铺关闭"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("扣除保证金 - 成功")
    void testDeductDeposit_Success() throws Exception {
        Long merchantId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/deposit-management/merchant/{merchantId}/deduct", merchantId)
                .param("amount", "1000")
                .param("reason", "违规处罚"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询保证金不足商家列表 - 成功")
    void testGetInsufficientDepositMerchants_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/deposit-management/insufficient"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计保证金总额 - 成功")
    void testGetTotalDeposit_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/deposit-management/statistics/total"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询保证金变动记录 - 成功")
    void testGetDepositChangeRecords_Success() throws Exception {
        Long merchantId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/deposit-management/merchant/{merchantId}/records", merchantId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    private DepositManagement createTestDeposit() {
        DepositManagement deposit = new DepositManagement();
        deposit.setMerchantId(1L);
        deposit.setDepositAmount(BigDecimal.valueOf(10000));
        deposit.setUsedAmount(BigDecimal.valueOf(0));
        deposit.setAvailableAmount(BigDecimal.valueOf(10000));
        deposit.setStatus(1);
        deposit.setCreateTime(LocalDateTime.now());
        
        return deposit;
    }
}
