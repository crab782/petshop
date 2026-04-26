package com.petshop.controller.bi;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.bi.BiCollectionTask;
import com.petshop.service.bi.BiCollectionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * BI 数据采集控制器集成测试
 */
@WebMvcTest(BiCollectionController.class)
@DisplayName("BI 数据采集控制器集成测试")
class BiCollectionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private BiCollectionService biCollectionService;

    private BiCollectionTask testTask;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testTask = new BiCollectionTask();
        testTask.setId(1L);
        testTask.setTaskName("测试任务");
        testTask.setTaskType("user");
        testTask.setStatus("pending");
    }

    @Test
    @DisplayName("手动触发数据采集 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testManualTriggerCollection_Success() throws Exception {
        doNothing().when(biCollectionService).manualTriggerCollection(anyString());

        mockMvc.perform(post("/api/admin/bi/collection/manual")
                        .with(csrf())
                        .param("collectionType", "user")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.message").value("数据采集任务已触发"));
    }

    @Test
    @DisplayName("手动触发数据采集 - 未授权")
    @WithMockUser(roles = "USER")
    void testManualTriggerCollection_Unauthorized() throws Exception {
        mockMvc.perform(post("/api/admin/bi/collection/manual")
                        .with(csrf())
                        .param("collectionType", "user")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("查询采集日志 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetCollectionLogs_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/collection/logs")
                        .param("current", "1")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("查询采集日志 - 带筛选条件")
    @WithMockUser(roles = "ADMIN")
    void testGetCollectionLogs_WithFilters() throws Exception {
        mockMvc.perform(get("/api/admin/bi/collection/logs")
                        .param("current", "1")
                        .param("size", "10")
                        .param("taskType", "user")
                        .param("status", "success")
                        .param("startTime", "2024-01-01T00:00:00")
                        .param("endTime", "2024-12-31T23:59:59")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查询采集任务 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetCollectionTasks_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/collection/tasks")
                        .param("current", "1")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("创建采集任务 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testCreateCollectionTask_Success() throws Exception {
        when(biCollectionService.createCollectionTask(any()))
                .thenReturn(testTask);

        mockMvc.perform(post("/api/admin/bi/collection/tasks")
                        .with(csrf())
                        .content(objectMapper.writeValueAsString(testTask))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    @DisplayName("创建采集任务 - 请求体为空")
    @WithMockUser(roles = "ADMIN")
    void testCreateCollectionTask_EmptyBody() throws Exception {
        mockMvc.perform(post("/api/admin/bi/collection/tasks")
                        .with(csrf())
                        .content("{}")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("更新采集任务 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testUpdateCollectionTask_Success() throws Exception {
        when(biCollectionService.updateCollectionTask(anyLong(), any()))
                .thenReturn(testTask);

        mockMvc.perform(put("/api/admin/bi/collection/tasks/1")
                        .with(csrf())
                        .content(objectMapper.writeValueAsString(testTask))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    @DisplayName("删除采集任务 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testDeleteCollectionTask_Success() throws Exception {
        doNothing().when(biCollectionService).deleteCollectionTask(anyLong());

        mockMvc.perform(delete("/api/admin/bi/collection/tasks/1")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("启动采集任务 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testStartCollectionTask_Success() throws Exception {
        doNothing().when(biCollectionService).startCollectionTask(anyLong());

        mockMvc.perform(post("/api/admin/bi/collection/tasks/1/start")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("停止采集任务 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testStopCollectionTask_Success() throws Exception {
        doNothing().when(biCollectionService).stopCollectionTask(anyLong());

        mockMvc.perform(post("/api/admin/bi/collection/tasks/1/stop")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("查看任务详情 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetTaskDetail_Success() throws Exception {
        when(biCollectionService.getTaskDetail(anyLong())).thenReturn(testTask);

        mockMvc.perform(get("/api/admin/bi/collection/tasks/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.taskName").value("测试任务"));
    }

    @Test
    @DisplayName("查看任务详情 - 任务不存在")
    @WithMockUser(roles = "ADMIN")
    void testGetTaskDetail_NotFound() throws Exception {
        when(biCollectionService.getTaskDetail(999L))
                .thenThrow(new RuntimeException("任务不存在"));

        mockMvc.perform(get("/api/admin/bi/collection/tasks/999")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("验证 Cron 表达式 - 有效")
    @WithMockUser(roles = "ADMIN")
    void testValidateCronExpression_Valid() throws Exception {
        when(biCollectionService.validateCronExpression(anyString()))
                .thenReturn(true);

        mockMvc.perform(get("/api/admin/bi/collection/validate-cron")
                        .param("cronExpression", "0 0 2 * * ?")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").value(true));
    }

    @Test
    @DisplayName("验证 Cron 表达式 - 无效")
    @WithMockUser(roles = "ADMIN")
    void testValidateCronExpression_Invalid() throws Exception {
        when(biCollectionService.validateCronExpression(anyString()))
                .thenReturn(false);

        mockMvc.perform(get("/api/admin/bi/collection/validate-cron")
                        .param("cronExpression", "invalid cron")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").value(false));
    }

    @Test
    @DisplayName("参数验证 - 缺少采集类型")
    @WithMockUser(roles = "ADMIN")
    void testManualTriggerCollection_MissingParameter() throws Exception {
        mockMvc.perform(post("/api/admin/bi/collection/manual")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("参数验证 - 分页参数默认值")
    @WithMockUser(roles = "ADMIN")
    void testGetCollectionLogs_DefaultPagination() throws Exception {
        mockMvc.perform(get("/api/admin/bi/collection/logs")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }
}
