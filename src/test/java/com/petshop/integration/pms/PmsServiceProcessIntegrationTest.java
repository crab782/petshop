package com.petshop.integration.pms;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.pms.*;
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
 * 服务过程管理集成测试
 * 测试服务记录创建、服务反馈、质量检查、服务异常处理、服务改进
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@ActiveProfiles("test")
@DisplayName("PMS 服务过程管理集成测试")
class PmsServiceProcessIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private PmsServiceRecordMapper serviceRecordMapper;

    @Autowired
    private PmsServiceFeedbackMapper serviceFeedbackMapper;

    @Autowired
    private PmsServiceQualityCheckMapper qualityCheckMapper;

    @Autowired
    private PmsServiceExceptionMapper serviceExceptionMapper;

    @Autowired
    private PmsServiceImprovementMapper serviceImprovementMapper;

    @Autowired
    private PmsAppointmentMapper appointmentMapper;

    @Autowired
    private PmsServiceItemMapper serviceItemMapper;

    private Integer testMerchantId;
    private PmsAppointment testAppointment;
    private PmsServiceItem testServiceItem;

    @BeforeEach
    void setUp() {
        testMerchantId = 999;

        testServiceItem = PmsTestDataFactory.createServiceItem(testMerchantId);
        serviceItemMapper.insert(testServiceItem);

        testAppointment = PmsTestDataFactory.createAppointment(testMerchantId, 888, testServiceItem.getId());
        testAppointment.setStatus("completed");
        appointmentMapper.insert(testAppointment);
    }

    @Test
    @DisplayName("创建服务记录 - 成功")
    @WithMockUser(authorities = {"merchant:pms:record:create"})
    void testCreateServiceRecord_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/service-records")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "appointmentId", testAppointment.getId(),
                        "serviceItemId", testServiceItem.getId(),
                        "technicianId", 1,
                        "recordNo", "REC" + System.currentTimeMillis(),
                        "serviceContent", "完成洗澡、修剪、造型",
                        "technicianNotes", "宠物很配合",
                        "duration", 60
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务记录列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:record:list"})
    void testListServiceRecords_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/service-records")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("查询服务记录详情 - 成功")
    @WithMockUser(authorities = {"merchant:pms:record:view"})
    void testGetServiceRecordById_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        mockMvc.perform(get("/api/merchant/pms/service-records/" + record.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(record.getId()));
    }

    @Test
    @DisplayName("更新服务记录 - 成功")
    @WithMockUser(authorities = {"merchant:pms:record:update"})
    void testUpdateServiceRecord_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        mockMvc.perform(put("/api/merchant/pms/service-records/" + record.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "serviceContent", "更新后的服务内容",
                        "technicianNotes", "更新后的备注"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("完成服务记录 - 成功")
    @WithMockUser(authorities = {"merchant:pms:record:update"})
    void testCompleteServiceRecord_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        record.setStatus("in_progress");
        serviceRecordMapper.insert(record);

        mockMvc.perform(put("/api/merchant/pms/service-records/" + record.getId() + "/complete")
                .with(csrf()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));

        PmsServiceRecord updated = serviceRecordMapper.selectById(record.getId());
        assertEquals("completed", updated.getStatus());
    }

    @Test
    @DisplayName("创建服务反馈 - 成功")
    @WithMockUser(authorities = {"merchant:pms:feedback:create"})
    void testCreateServiceFeedback_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        mockMvc.perform(post("/api/merchant/pms/service-feedback")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "serviceRecordId", record.getId(),
                        "userId", 1,
                        "rating", 5,
                        "feedbackContent", "服务很好，宠物很满意"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务反馈列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:feedback:list"})
    void testListServiceFeedback_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        PmsServiceFeedback feedback = PmsTestDataFactory.createServiceFeedback(testMerchantId, record.getId());
        serviceFeedbackMapper.insert(feedback);

        mockMvc.perform(get("/api/merchant/pms/service-feedback")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("serviceRecordId", String.valueOf(record.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("回复服务反馈 - 成功")
    @WithMockUser(authorities = {"merchant:pms:feedback:reply"})
    void testReplyServiceFeedback_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        PmsServiceFeedback feedback = PmsTestDataFactory.createServiceFeedback(testMerchantId, record.getId());
        serviceFeedbackMapper.insert(feedback);

        mockMvc.perform(post("/api/merchant/pms/service-feedback/" + feedback.getId() + "/reply")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "replyContent", "感谢您的好评，我们会继续努力"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建质量检查 - 成功")
    @WithMockUser(authorities = {"merchant:pms:quality:create"})
    void testCreateQualityCheck_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        mockMvc.perform(post("/api/merchant/pms/quality-checks")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "serviceRecordId", record.getId(),
                        "checkNo", "QC" + System.currentTimeMillis(),
                        "checkerId", 1,
                        "checkResult", "passed",
                        "checkScore", 95,
                        "checkItems", "[{\"item\":\"服务态度\",\"score\":95}]"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询质量检查列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:quality:list"})
    void testListQualityChecks_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        PmsServiceQualityCheck check = PmsTestDataFactory.createQualityCheck(testMerchantId, record.getId());
        qualityCheckMapper.insert(check);

        mockMvc.perform(get("/api/merchant/pms/quality-checks")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("更新质量检查结果 - 成功")
    @WithMockUser(authorities = {"merchant:pms:quality:update"})
    void testUpdateQualityCheck_Success() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        PmsServiceQualityCheck check = PmsTestDataFactory.createQualityCheck(testMerchantId, record.getId());
        qualityCheckMapper.insert(check);

        mockMvc.perform(put("/api/merchant/pms/quality-checks/" + check.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "checkResult", "failed",
                        "issues", "发现质量问题",
                        "improvementSuggestions", "需要改进"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建服务异常 - 成功")
    @WithMockUser(authorities = {"merchant:pms:exception:create"})
    void testCreateServiceException_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/service-exceptions")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "appointmentId", testAppointment.getId(),
                        "exceptionNo", "EXC" + System.currentTimeMillis(),
                        "exceptionType", "quality",
                        "exceptionLevel", "high",
                        "description", "服务质量不达标",
                        "handlePlan", "重新服务并道歉"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务异常列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:exception:list"})
    void testListServiceExceptions_Success() throws Exception {
        PmsServiceException exception = PmsTestDataFactory.createServiceException(testMerchantId, testAppointment.getId());
        serviceExceptionMapper.insert(exception);

        mockMvc.perform(get("/api/merchant/pms/service-exceptions")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("处理服务异常 - 成功")
    @WithMockUser(authorities = {"merchant:pms:exception:handle"})
    void testHandleServiceException_Success() throws Exception {
        PmsServiceException exception = PmsTestDataFactory.createServiceException(testMerchantId, testAppointment.getId());
        serviceExceptionMapper.insert(exception);

        mockMvc.perform(put("/api/merchant/pms/service-exceptions/" + exception.getId() + "/handle")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "handleStatus", "resolved",
                        "handleResult", "已解决，客户满意",
                        "handleTime", java.time.LocalDateTime.now().toString()
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("创建服务改进 - 成功")
    @WithMockUser(authorities = {"merchant:pms:improvement:create"})
    void testCreateServiceImprovement_Success() throws Exception {
        mockMvc.perform(post("/api/merchant/pms/service-improvements")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "merchantId", testMerchantId,
                        "improvementNo", "IMP" + System.currentTimeMillis(),
                        "improvementType", "process",
                        "title", "优化服务流程",
                        "description", "简化服务流程，提高效率",
                        "priority", "high",
                        "expectedEffect", "提升客户满意度"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询服务改进列表 - 成功")
    @WithMockUser(authorities = {"merchant:pms:improvement:list"})
    void testListServiceImprovements_Success() throws Exception {
        PmsServiceImprovement improvement = PmsTestDataFactory.createServiceImprovement(testMerchantId);
        serviceImprovementMapper.insert(improvement);

        mockMvc.perform(get("/api/merchant/pms/service-improvements")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    @DisplayName("更新服务改进状态 - 成功")
    @WithMockUser(authorities = {"merchant:pms:improvement:update"})
    void testUpdateServiceImprovement_Success() throws Exception {
        PmsServiceImprovement improvement = PmsTestDataFactory.createServiceImprovement(testMerchantId);
        serviceImprovementMapper.insert(improvement);

        mockMvc.perform(put("/api/merchant/pms/service-improvements/" + improvement.getId())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "status", "in_progress",
                        "progress", 50
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("完成服务改进 - 成功")
    @WithMockUser(authorities = {"merchant:pms:improvement:update"})
    void testCompleteServiceImprovement_Success() throws Exception {
        PmsServiceImprovement improvement = PmsTestDataFactory.createServiceImprovement(testMerchantId);
        serviceImprovementMapper.insert(improvement);

        mockMvc.perform(put("/api/merchant/pms/service-improvements/" + improvement.getId() + "/complete")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                        "result", "改进完成，效果显著"
                ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取服务质量统计 - 成功")
    @WithMockUser(authorities = {"merchant:pms:quality:stats"})
    void testGetQualityStats_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/quality/stats")
                .param("merchantId", String.valueOf(testMerchantId))
                .param("startDate", java.time.LocalDate.now().minusDays(30).toString())
                .param("endDate", java.time.LocalDate.now().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取服务反馈统计 - 成功")
    @WithMockUser(authorities = {"merchant:pms:feedback:stats"})
    void testGetFeedbackStats_Success() throws Exception {
        mockMvc.perform(get("/api/merchant/pms/feedback/stats")
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("查询服务记录 - 无权限")
    void testGetServiceRecord_NoAuthority() throws Exception {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        mockMvc.perform(get("/api/merchant/pms/service-records/" + record.getId())
                .param("merchantId", String.valueOf(testMerchantId)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("验证服务记录数据完整性")
    void testServiceRecordDataIntegrity() {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        PmsServiceRecord saved = serviceRecordMapper.selectById(record.getId());
        assertNotNull(saved);
        assertEquals(record.getRecordNo(), saved.getRecordNo());
        assertEquals("completed", saved.getStatus());
    }

    @Test
    @DisplayName("验证服务反馈数据完整性")
    void testServiceFeedbackDataIntegrity() {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        PmsServiceFeedback feedback = PmsTestDataFactory.createServiceFeedback(testMerchantId, record.getId());
        serviceFeedbackMapper.insert(feedback);

        PmsServiceFeedback saved = serviceFeedbackMapper.selectById(feedback.getId());
        assertNotNull(saved);
        assertEquals(5, saved.getRating());
        assertEquals(1, saved.getStatus());
    }

    @Test
    @DisplayName("验证质量检查数据完整性")
    void testQualityCheckDataIntegrity() {
        PmsServiceRecord record = PmsTestDataFactory.createServiceRecord(testMerchantId, testAppointment.getId());
        serviceRecordMapper.insert(record);

        PmsServiceQualityCheck check = PmsTestDataFactory.createQualityCheck(testMerchantId, record.getId());
        qualityCheckMapper.insert(check);

        PmsServiceQualityCheck saved = qualityCheckMapper.selectById(check.getId());
        assertNotNull(saved);
        assertEquals("passed", saved.getCheckResult());
        assertTrue(saved.getCheckScore() >= 90);
    }
}
