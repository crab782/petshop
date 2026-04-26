package com.petshop.integration.pms;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.pms.ServiceItemCreateRequest;
import com.petshop.dto.pms.ServiceItemUpdateRequest;
import com.petshop.entity.pms.PmsServiceItem;
import com.petshop.entity.pms.PmsServicePackage;
import com.petshop.entity.pms.PmsServiceStandard;
import com.petshop.entity.pms.PmsServiceProcess;
import com.petshop.mapper.pms.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 服务项目管理集成测试
 * 测试服务项目 CRUD 流程、服务流程配置、服务标准管理、服务套餐管理
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("PMS 服务项目管理集成测试")
class PmsServiceItemIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PmsServiceItemMapper serviceItemMapper;

    @Autowired
    private PmsServicePackageMapper servicePackageMapper;

    @Autowired
    private PmsServiceStandardMapper serviceStandardMapper;

    @Autowired
    private PmsServiceProcessMapper serviceProcessMapper;

    private Integer testMerchantId;
    private PmsServiceItem testServiceItem;
    private PmsServiceProcess testProcess;
    private PmsServiceStandard testStandard;
    private PmsServicePackage testPackage;

    @BeforeEach
    void setUp() {
        testMerchantId = 999;

        testServiceItem = PmsTestDataFactory.createServiceItem(testMerchantId);
        serviceItemMapper.insert(testServiceItem);

        testProcess = PmsTestDataFactory.createServiceProcess(testMerchantId);
        serviceProcessMapper.insert(testProcess);

        testStandard = PmsTestDataFactory.createServiceStandard(testMerchantId, testServiceItem.getId());
        serviceStandardMapper.insert(testStandard);

        testPackage = PmsTestDataFactory.createServicePackage(testMerchantId);
        servicePackageMapper.insert(testPackage);
    }

    @Test
    @DisplayName("查询服务项目列表 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:list"})
    void testListServiceItems_Success() throws Exception {
        mockMvc.perform(get("/api/admin/pms/service/items")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("status", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("查询服务项目详情 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:view"})
    void testGetServiceItemById_Success() throws Exception {
        mockMvc.perform(get("/api/admin/pms/service/items/" + testServiceItem.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(testServiceItem.getId()));
    }

    @Test
    @DisplayName("创建服务项目 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:create"})
    void testCreateServiceItem_Success() throws Exception {
        ServiceItemCreateRequest request = PmsTestDataFactory.createServiceItemRequest();

        mockMvc.perform(post("/api/admin/pms/service/items")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建服务项目 - 验证失败")
    @WithMockUser(authorities = {"admin:pms:service:item:create"})
    void testCreateServiceItem_ValidationFailed() throws Exception {
        ServiceItemCreateRequest invalidRequest = new ServiceItemCreateRequest();
        invalidRequest.setName("");

        mockMvc.perform(post("/api/admin/pms/service/items")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidRequest)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("更新服务项目 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:update"})
    void testUpdateServiceItem_Success() throws Exception {
        ServiceItemUpdateRequest request = PmsTestDataFactory.createServiceItemUpdateRequest();

        mockMvc.perform(put("/api/admin/pms/service/items/" + testServiceItem.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("更新服务项目 - 不存在")
    @WithMockUser(authorities = {"admin:pms:service:item:update"})
    void testUpdateServiceItem_NotFound() throws Exception {
        ServiceItemUpdateRequest request = PmsTestDataFactory.createServiceItemUpdateRequest();

        mockMvc.perform(put("/api/admin/pms/service/items/99999")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("删除服务项目 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:delete"})
    void testDeleteServiceItem_Success() throws Exception {
        mockMvc.perform(delete("/api/admin/pms/service/items/" + testServiceItem.getId())
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("批量更新服务项目状态 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:update"})
    void testBatchUpdateStatus_Success() throws Exception {
        List<Integer> ids = List.of(testServiceItem.getId());

        mockMvc.perform(put("/api/admin/pms/service/items/status")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of("ids", ids, "status", 0))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("启用服务项目 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:update"})
    void testEnableServiceItem_Success() throws Exception {
        testServiceItem.setStatus(0);
        serviceItemMapper.updateById(testServiceItem);

        mockMvc.perform(put("/api/admin/pms/service/items/" + testServiceItem.getId() + "/enable")
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("禁用服务项目 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:item:update"})
    void testDisableServiceItem_Success() throws Exception {
        mockMvc.perform(put("/api/admin/pms/service/items/" + testServiceItem.getId() + "/disable")
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建服务流程 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:process:create"})
    void testCreateServiceProcess_Success() throws Exception {
        PmsServiceProcess newProcess = PmsTestDataFactory.createServiceProcess(testMerchantId);
        newProcess.setProcessCode("NEW_PROC");

        mockMvc.perform(post("/api/admin/pms/service/process")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "processName", newProcess.getProcessName(),
                        "processCode", newProcess.getProcessCode(),
                        "description", newProcess.getDescription(),
                        "steps", newProcess.getSteps()
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务流程列表 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:process:list"})
    void testListServiceProcesses_Success() throws Exception {
        mockMvc.perform(get("/api/admin/pms/service/process")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("更新服务流程 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:process:update"})
    void testUpdateServiceProcess_Success() throws Exception {
        mockMvc.perform(put("/api/admin/pms/service/process/" + testProcess.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "processName", "更新后的流程",
                        "description", "更新后的描述"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("删除服务流程 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:process:delete"})
    void testDeleteServiceProcess_Success() throws Exception {
        mockMvc.perform(delete("/api/admin/pms/service/process/" + testProcess.getId())
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建服务标准 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:standard:create"})
    void testCreateServiceStandard_Success() throws Exception {
        mockMvc.perform(post("/api/admin/pms/service/standard")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "serviceItemId", testServiceItem.getId(),
                        "standardName", "新服务标准",
                        "standardCode", "NEW_STD",
                        "description", "新服务标准描述"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务标准 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:standard:view"})
    void testGetServiceStandard_Success() throws Exception {
        mockMvc.perform(get("/api/admin/pms/service/standard/" + testStandard.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("更新服务标准 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:standard:update"})
    void testUpdateServiceStandard_Success() throws Exception {
        mockMvc.perform(put("/api/admin/pms/service/standard/" + testStandard.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "standardName", "更新后的标准",
                        "version", "2.0"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("删除服务标准 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:standard:delete"})
    void testDeleteServiceStandard_Success() throws Exception {
        mockMvc.perform(delete("/api/admin/pms/service/standard/" + testStandard.getId())
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建服务套餐 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:package:create"})
    void testCreateServicePackage_Success() throws Exception {
        mockMvc.perform(post("/api/admin/pms/service/package")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "packageName", "新套餐",
                        "packageCode", "NEW_PKG",
                        "description", "新套餐描述",
                        "totalPrice", 599.00,
                        "discountPrice", 499.00,
                        "validDays", 30
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务套餐列表 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:package:list"})
    void testListServicePackages_Success() throws Exception {
        mockMvc.perform(get("/api/admin/pms/service/package")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("更新服务套餐 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:package:update"})
    void testUpdateServicePackage_Success() throws Exception {
        mockMvc.perform(put("/api/admin/pms/service/package/" + testPackage.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "packageName", "更新后的套餐",
                        "discountPrice", 399.00
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("删除服务套餐 - 成功")
    @WithMockUser(authorities = {"admin:pms:service:package:delete"})
    void testDeleteServicePackage_Success() throws Exception {
        mockMvc.perform(delete("/api/admin/pms/service/package/" + testPackage.getId())
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务项目 - 无权限")
    void testGetServiceItem_NoAuthority() throws Exception {
        mockMvc.perform(get("/api/admin/pms/service/items/" + testServiceItem.getId()))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("创建服务项目 - 无权限")
    void testCreateServiceItem_NoAuthority() throws Exception {
        ServiceItemCreateRequest request = PmsTestDataFactory.createServiceItemRequest();

        mockMvc.perform(post("/api/admin/pms/service/items")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("验证服务数据完整性")
    void testServiceItemDataIntegrity() {
        PmsServiceItem savedItem = serviceItemMapper.selectById(testServiceItem.getId());
        assertNotNull(savedItem);
        assertEquals(testServiceItem.getName(), savedItem.getName());
        assertEquals(testServiceItem.getMerchantId(), savedItem.getMerchantId());
        assertEquals(1, savedItem.getStatus());
    }

    @Test
    @DisplayName("验证服务流程数据完整性")
    void testServiceProcessDataIntegrity() {
        PmsServiceProcess savedProcess = serviceProcessMapper.selectById(testProcess.getId());
        assertNotNull(savedProcess);
        assertEquals(testProcess.getProcessName(), savedProcess.getProcessName());
        assertEquals(1, savedProcess.getStatus());
    }

    @Test
    @DisplayName("验证服务标准数据完整性")
    void testServiceStandardDataIntegrity() {
        PmsServiceStandard savedStandard = serviceStandardMapper.selectById(testStandard.getId());
        assertNotNull(savedStandard);
        assertEquals(testStandard.getStandardName(), savedStandard.getStandardName());
        assertEquals(1, savedStandard.getStatus());
    }

    @Test
    @DisplayName("验证服务套餐数据完整性")
    void testServicePackageDataIntegrity() {
        PmsServicePackage savedPackage = servicePackageMapper.selectById(testPackage.getId());
        assertNotNull(savedPackage);
        assertEquals(testPackage.getPackageName(), savedPackage.getPackageName());
        assertEquals(1, savedPackage.getStatus());
    }
}
