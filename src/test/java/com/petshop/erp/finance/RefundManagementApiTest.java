package com.petshop.erp.finance;

import com.petshop.entity.RefundManagement;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("退款管理 API 测试")
class RefundManagementApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建退款申请 - 成功")
    void testCreateRefund_Success() throws Exception {
        RefundManagement refund = createTestRefund();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/refund-management/create")
                .content(asJsonString(refund)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询退款列表 - 成功")
    void testGetRefundList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按订单 ID 筛选退款 - 成功")
    void testGetRefundList_ByOrderId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/list")
                .param("orderId", "1")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按退款状态筛选 - 成功")
    void testGetRefundList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/list")
                .param("refundStatus", "PENDING")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询退款详情 - 成功")
    void testGetRefundDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核通过退款 - 成功")
    void testApproveRefund_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/refund-management/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核拒绝退款 - 成功")
    void testRejectRefund_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/refund-management/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("确认退款打款 - 成功")
    void testConfirmRefundPayment_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/refund-management/{id}/payment", testId)
                .param("paymentNo", "REFUND001")
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待审核退款列表 - 成功")
    void testGetPendingRefunds_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计退款总额 - 成功")
    void testGetTotalRefundAmount_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/statistics/total"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("统计退款率 - 成功")
    void testGetRefundRate_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/statistics/rate"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询退款原因分布 - 成功")
    void testGetRefundReasonStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/refund-management/statistics/reason"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private RefundManagement createTestRefund() {
        RefundManagement refund = new RefundManagement();
        refund.setRefundNo("REFUND001");
        refund.setOrderId(1L);
        refund.setAmount(BigDecimal.valueOf(500));
        refund.setRefundReason("商品质量问题");
        refund.setRefundStatus("PENDING");
        refund.setApplyTime(LocalDateTime.now());
        
        return refund;
    }
}
