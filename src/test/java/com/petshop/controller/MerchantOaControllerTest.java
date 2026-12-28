package com.petshop.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.controller.api.MerchantOaController;
import com.petshop.entity.OaReminder;
import com.petshop.service.OaApprovalService;
import com.petshop.service.OaDocumentService;
import com.petshop.service.OaMaterialService;
import com.petshop.service.OaMeetingService;
import com.petshop.service.OaReminderService;
import com.petshop.service.OaStatsService;
import com.petshop.service.OaTaskService;
import com.petshop.util.OaReminderTestUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.http.converter.ByteArrayHttpMessageConverter;
import org.springframework.http.converter.json.MappingJackson2HttpMessageConverter;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
@DisplayName("MerchantOaController 单元测试")
class MerchantOaControllerTest {

    @Mock private OaApprovalService approvalService;
    @Mock private OaDocumentService documentService;
    @Mock private OaMeetingService meetingService;
    @Mock private OaTaskService taskService;
    @Mock private OaMaterialService materialService;
    @Mock private OaReminderService reminderService;
    @Mock private OaStatsService statsService;
    @Mock private OaReminderTestUtil reminderTestUtil;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        MerchantOaController controller = new MerchantOaController(
                approvalService, documentService, meetingService, taskService,
                materialService, reminderService, statsService, reminderTestUtil);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setMessageConverters(
                        new MappingJackson2HttpMessageConverter(new ObjectMapper().findAndRegisterModules()),
                        new ByteArrayHttpMessageConverter())
                .build();
    }

    @Test
    @DisplayName("OA 概览统计使用硬编码商家/用户 ID 1 调用统计服务")
    void dashboardOverviewUsesHardcodedIds() throws Exception {
        // Arrange
        when(statsService.getDashboardOverview(1, 1)).thenReturn(Map.of("pendingApprovals", 2));

        // Act & Assert
        mockMvc.perform(get("/api/merchant/oa/stats/overview"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.pendingApprovals").value(2));
        verify(statsService).getDashboardOverview(1, 1);
    }

    @Test
    @DisplayName("仪表盘聚合各服务固定计数并返回四项指标")
    void dashboardAggregatesServices() throws Exception {
        // Arrange
        when(approvalService.getPendingCount(1, 1)).thenReturn(4);
        when(taskService.getTaskStats(1L, 1L)).thenReturn(5);
        when(reminderService.getUnreadCount(1L)).thenReturn(6);
        when(materialService.getMaterialCount(1L, 1L)).thenReturn(7);

        // Act & Assert
        mockMvc.perform(get("/api/merchant/oa/stats/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.pendingApprovals").value(4))
                .andExpect(jsonPath("$.data.myTasks").value(5))
                .andExpect(jsonPath("$.data.unreadReminders").value(6))
                .andExpect(jsonPath("$.data.myMaterials").value(7));
    }

    @Test
    @DisplayName("导出审批报表在服务返回 null 时仍 200 且响应体为空")
    void exportWhenServiceReturnsNullIsEmpty() throws Exception {
        // Arrange
        when(statsService.exportApprovalReport(eq(1), any(), any(), eq("csv"))).thenReturn(null);

        // Act & Assert
        mockMvc.perform(get("/api/merchant/oa/stats/export/approvals")
                        .param("startDate", "2026-01-01").param("endDate", "2026-12-31").param("type", "csv"))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Type", MediaType.APPLICATION_OCTET_STREAM_VALUE))
                .andExpect(content().bytes(new byte[0]));
    }

    @Test
    @DisplayName("创建审批透传请求体与硬编码商家/用户 ID")
    void createApprovalDelegates() throws Exception {
        // Arrange
        when(approvalService.createApproval(any(), eq(1), eq(1))).thenReturn(33);

        // Act & Assert
        mockMvc.perform(post("/api/merchant/oa/approvals")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"LEAVE\",\"reason\":\"请假\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("创建审批成功"))
                .andExpect(jsonPath("$.data").value(33));
        verify(approvalService).createApproval(any(), eq(1), eq(1));
    }

    @Test
    @DisplayName("审批通过读取 comment 并把服务 false 原样返回在成功信封中")
    void approveReturnsServiceBooleanInSuccessEnvelope() throws Exception {
        // Arrange
        when(approvalService.approve(33, 1, "同意")).thenReturn(false);

        // Act & Assert
        mockMvc.perform(post("/api/merchant/oa/approvals/33/approve")
                        .contentType(MediaType.APPLICATION_JSON).content("{\"comment\":\"同意\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("审批通过"))
                .andExpect(jsonPath("$.data").value(false));
        verify(approvalService).approve(33, 1, "同意");
    }

    @Test
    @DisplayName("更新任务未传 assigneeId 时不调用服务且直接返回 true")
    void updateTaskWithoutAssigneeSkipsService() throws Exception {
        // Act & Assert
        mockMvc.perform(put("/api/merchant/oa/tasks/1")
                        .contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("更新任务成功"))
                .andExpect(jsonPath("$.data").value(true));
        verifyNoInteractions(taskService);
    }

    @Test
    @DisplayName("更新任务传 assigneeId 时调用 assignTask 并返回其结果")
    void updateTaskWithAssigneeDelegates() throws Exception {
        // Arrange
        when(taskService.assignTask(1L, 9L, 1L)).thenReturn(false);

        // Act & Assert
        mockMvc.perform(put("/api/merchant/oa/tasks/1")
                        .contentType(MediaType.APPLICATION_JSON).content("{\"assigneeId\":9}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value(false));
        verify(taskService).assignTask(1L, 9L, 1L);
    }

    @Test
    @DisplayName("提醒未读数量把服务计数包装为 total 字段")
    void unreadCountWrapsTotal() throws Exception {
        // Arrange
        when(reminderService.getUnreadCount(1L)).thenReturn(5);

        // Act & Assert
        mockMvc.perform(get("/api/merchant/oa/reminders/unread-count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.total").value(5));
    }

    @Test
    @DisplayName("测试提醒接口调用工具类生成提醒并返回固定消息")
    void testRemindersDelegatesToUtil() throws Exception {
        // Act & Assert
        mockMvc.perform(post("/api/merchant/oa/reminders/test"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("测试提醒生成成功"));
        verify(reminderTestUtil).generateTestReminders(1L);
    }

    @Test
    @DisplayName("上传资料透传文件、标题与默认权限")
    void uploadMaterialDelegates() throws Exception {
        // Arrange
        when(materialService.uploadMaterial(any(), eq("制度"), isNull(), isNull(), eq(1L), eq(1L))).thenReturn(44L);
        MockMultipartFile file = new MockMultipartFile("file", "a.txt", "text/plain", "hi".getBytes());

        // Act & Assert
        mockMvc.perform(multipart("/api/merchant/oa/materials/upload").file(file).param("title", "制度"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("上传资料成功"))
                .andExpect(jsonPath("$.data").value(44));
        verify(materialService).uploadMaterial(any(), eq("制度"), isNull(), isNull(), eq(1L), eq(1L));
    }

    @Test
    @DisplayName("提醒列表返回空集合与 success 消息")
    void remindersReturnsServiceList() throws Exception {
        // Arrange
        when(reminderService.getMyReminders(1L, "approval", false, 20)).thenReturn(List.of(new OaReminder()));

        // Act & Assert
        mockMvc.perform(get("/api/merchant/oa/reminders")
                        .param("type", "approval").param("isRead", "false").param("limit", "20"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());
        verify(reminderService).getMyReminders(1L, "approval", false, 20);
    }
}
