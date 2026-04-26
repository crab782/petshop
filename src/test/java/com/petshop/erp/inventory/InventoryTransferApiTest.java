package com.petshop.erp.inventory;

import com.petshop.entity.InventoryTransfer;
import com.petshop.erp.ErpApiTestBase;
import com.petshop.erp.ErpTestConstants;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.time.LocalDateTime;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@DisplayName("库存调拨管理 API 测试")
class InventoryTransferApiTest extends ErpApiTestBase {
    
    @Test
    @DisplayName("创建库存调拨单 - 成功")
    void testCreateInventoryTransfer_Success() throws Exception {
        InventoryTransfer transfer = createTestTransfer();
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/inventory-transfer/create")
                .content(asJsonString(transfer)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").exists());
    }
    
    @Test
    @DisplayName("分页查询库存调拨列表 - 成功")
    void testGetInventoryTransferList_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-transfer/list")
                .param("pageNum", String.valueOf(ErpTestConstants.DEFAULT_PAGE_NUM))
                .param("pageSize", String.valueOf(ErpTestConstants.DEFAULT_PAGE_SIZE)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.list").isArray())
                .andExpect(jsonPath("$.data.total").exists());
    }
    
    @Test
    @DisplayName("按调拨单号搜索 - 成功")
    void testGetInventoryTransferList_ByTransferNo_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-transfer/list")
                .param("transferNo", "TF001")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("按调拨状态筛选 - 成功")
    void testGetInventoryTransferList_ByStatus_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-transfer/list")
                .param("status", "PENDING")
                .param("pageNum", "1")
                .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询调拨详情 - 成功")
    void testGetInventoryTransferDetail_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-transfer/{id}", testId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("审核调拨单 - 成功")
    void testApproveInventoryTransfer_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/inventory-transfer/{id}/approve", testId)
                .param("opinion", ErpTestConstants.DEFAULT_OPINION))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("驳回调拨单 - 成功")
    void testRejectInventoryTransfer_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/admin/erp/inventory-transfer/{id}/reject", testId)
                .param("reason", ErpTestConstants.DEFAULT_REJECTION_REASON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("确认调拨出库 - 成功")
    void testConfirmTransferOut_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/inventory-transfer/{id}/out", testId)
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("确认调拨入库 - 成功")
    void testConfirmTransferIn_Success() throws Exception {
        Long testId = 1L;
        
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/admin/erp/inventory-transfer/{id}/in", testId)
                .param("operator", "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
    
    @Test
    @DisplayName("查询待审核调拨单 - 成功")
    void testGetPendingTransfers_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-transfer/pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    @Test
    @DisplayName("统计调拨次数 - 成功")
    void testGetTransferCountStatistics_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-transfer/statistics/count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }
    
    @Test
    @DisplayName("查询仓库间调拨排行 - 成功")
    void testGetWarehouseTransferRanking_Success() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .get("/api/admin/erp/inventory-transfer/statistics/warehouse-ranking"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }
    
    private InventoryTransfer createTestTransfer() {
        InventoryTransfer transfer = new InventoryTransfer();
        transfer.setTransferNo("TF001");
        transfer.setFromWarehouseId(1L);
        transfer.setToWarehouseId(2L);
        transfer.setProductId(1L);
        transfer.setQuantity(50);
        transfer.setStatus("PENDING");
        transfer.setTransferTime(LocalDateTime.now());
        transfer.setReason("库存调配");
        
        return transfer;
    }
}
