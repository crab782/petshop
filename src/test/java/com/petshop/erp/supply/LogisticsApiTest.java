package com.petshop.erp.supply;

import com.petshop.entity.Logistics;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("物流管理 API 测试")
class LogisticsApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建物流记录 - 成功")
    void testCreateLogistics_Success() throws Exception {
        Logistics logistics = createTestLogistics();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/logistics/create")
                .content(asJsonString(logistics)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询物流列表 - 成功")
    void testGetLogisticsList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/logistics/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按物流单号查询 - 成功")
    void testGetLogistics_ByTrackingNo_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/logistics/tracking/TRK001"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按订单 ID 查询物流 - 成功")
    void testGetLogistics_ByOrderId_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/logistics/order/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询物流详情 - 成功")
    void testGetLogisticsDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/logistics/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("更新物流状态 - 成功")
    void testUpdateLogisticsStatus_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/logistics/{id}/status", testId)
                .param("status", "IN_TRANSIT"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("记录物流轨迹 - 成功")
    void testRecordLogisticsTrack_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/logistics/{id}/track", testId)
                .param("location", "北京转运中心")
                .param("description", "已到达转运中心"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询物流轨迹列表 - 成功")
    void testGetLogisticsTracks_Success() throws Exception {
        Long logisticsId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/logistics/{logisticsId}/tracks", logisticsId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("确认签收 - 成功")
    void testConfirmDelivery_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/logistics/{id}/deliver", testId)
                .param("receiver", "张三"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("统计物流公司分布 - 成功")
    void testGetLogisticsCompanyStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/logistics/statistics/company"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    private Logistics createTestLogistics() {
        Logistics logistics = new Logistics();
        logistics.setTrackingNo("TRK001");
        logistics.setOrderId(1L);
        logistics.setLogisticsCompany("顺丰速运");
        logistics.setStatus("PENDING");
        logistics.setSenderAddress("北京市朝阳区");
        logistics.setReceiverAddress("上海市浦东新区");
        logistics.setCreateTime(LocalDateTime.now());
        
        return logistics;
    }
}
