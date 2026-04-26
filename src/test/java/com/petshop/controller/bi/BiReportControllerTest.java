package com.petshop.controller.bi;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.bi.BiReportDTO;
import com.petshop.entity.bi.BiReport;
import com.petshop.service.bi.BiReportService;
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
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * BI 报表控制器集成测试
 */
@WebMvcTest(BiReportController.class)
@DisplayName("BI 报表控制器集成测试")
class BiReportControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private BiReportService biReportService;

    private BiReport testReport;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testReport = new BiReport();
        testReport.setId(1L);
        testReport.setReportCode("RPT001");
        testReport.setReportName("测试报表");
        testReport.setReportType("dashboard");
        testReport.setStatus(1);
    }

    @Test
    @DisplayName("分页查询报表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetReports_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/reports")
                        .param("current", "1")
                        .param("size", "10")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("分页查询报表 - 带筛选条件")
    @WithMockUser(roles = "ADMIN")
    void testGetReports_WithFilters() throws Exception {
        mockMvc.perform(get("/api/admin/bi/reports")
                        .param("current", "1")
                        .param("size", "10")
                        .param("reportType", "dashboard")
                        .param("businessDomain", "user")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("获取报表详情 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetReportDetail_Success() throws Exception {
        when(biReportService.getReportDetail(anyLong())).thenReturn(testReport);

        mockMvc.perform(get("/api/admin/bi/reports/1")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1))
                .andExpect(jsonPath("$.data.reportName").value("测试报表"));
    }

    @Test
    @DisplayName("创建报表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testCreateReport_Success() throws Exception {
        when(biReportService.createReport(any(BiReportDTO.class))).thenReturn(testReport);

        mockMvc.perform(post("/api/admin/bi/reports")
                        .with(csrf())
                        .content(objectMapper.writeValueAsString(testReport))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    @DisplayName("创建报表 - 未授权")
    @WithMockUser(roles = "USER")
    void testCreateReport_Unauthorized() throws Exception {
        mockMvc.perform(post("/api/admin/bi/reports")
                        .with(csrf())
                        .content(objectMapper.writeValueAsString(testReport))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("更新报表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testUpdateReport_Success() throws Exception {
        when(biReportService.updateReport(anyLong(), any(BiReportDTO.class))).thenReturn(testReport);

        mockMvc.perform(put("/api/admin/bi/reports/1")
                        .with(csrf())
                        .content(objectMapper.writeValueAsString(testReport))
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    @DisplayName("删除报表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testDeleteReport_Success() throws Exception {
        doNothing().when(biReportService).deleteReport(anyLong());

        mockMvc.perform(delete("/api/admin/bi/reports/1")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("发布报表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testPublishReport_Success() throws Exception {
        doNothing().when(biReportService).publishReport(anyLong());

        mockMvc.perform(post("/api/admin/bi/reports/1/publish")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("下架报表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testUnpublishReport_Success() throws Exception {
        doNothing().when(biReportService).unpublishReport(anyLong());

        mockMvc.perform(post("/api/admin/bi/reports/1/unpublish")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("生成分享链接 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGenerateShareLink_Success() throws Exception {
        when(biReportService.generateShareLink(anyLong())).thenReturn("http://share.link?token=abc123");

        mockMvc.perform(post("/api/admin/bi/reports/1/share")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("导出报表 - PDF")
    @WithMockUser(roles = "ADMIN")
    void testExportReport_Pdf() throws Exception {
        when(biReportService.exportReport(anyLong(), anyString()))
                .thenReturn(new byte[]{1, 2, 3});

        mockMvc.perform(get("/api/admin/bi/reports/1/export")
                        .param("format", "pdf")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("导出报表 - Excel")
    @WithMockUser(roles = "ADMIN")
    void testExportReport_Excel() throws Exception {
        when(biReportService.exportReport(anyLong(), anyString()))
                .thenReturn(new byte[]{1, 2, 3});

        mockMvc.perform(get("/api/admin/bi/reports/1/export")
                        .param("format", "excel")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("导出报表 - CSV")
    @WithMockUser(roles = "ADMIN")
    void testExportReport_Csv() throws Exception {
        when(biReportService.exportReport(anyLong(), anyString()))
                .thenReturn(new byte[]{1, 2, 3});

        mockMvc.perform(get("/api/admin/bi/reports/1/export")
                        .param("format", "csv")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("获取报表模板列表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetReportTemplates_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/reports/templates")
                        .param("templateType", "dashboard")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("获取报表统计 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testGetReportStatistics_Success() throws Exception {
        mockMvc.perform(get("/api/admin/bi/reports/statistics")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data").exists());
    }

    @Test
    @DisplayName("刷新报表数据 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testRefreshReportData_Success() throws Exception {
        doNothing().when(biReportService).refreshReportData(anyLong());

        mockMvc.perform(post("/api/admin/bi/reports/1/refresh")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200));
    }

    @Test
    @DisplayName("克隆报表 - 成功")
    @WithMockUser(roles = "ADMIN")
    void testCloneReport_Success() throws Exception {
        when(biReportService.cloneReport(anyLong(), anyString())).thenReturn(testReport);

        mockMvc.perform(post("/api/admin/bi/reports/1/clone")
                        .with(csrf())
                        .param("newName", "克隆报表")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(200))
                .andExpect(jsonPath("$.data.id").value(1));
    }

    @Test
    @DisplayName("参数验证 - 报表 ID 不存在")
    @WithMockUser(roles = "ADMIN")
    void testGetReportDetail_NotFound() throws Exception {
        when(biReportService.getReportDetail(999L))
                .thenThrow(new RuntimeException("报表不存在"));

        mockMvc.perform(get("/api/admin/bi/reports/999")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }

    @Test
    @DisplayName("参数验证 - 导出格式不支持")
    @WithMockUser(roles = "ADMIN")
    void testExportReport_UnsupportedFormat() throws Exception {
        when(biReportService.exportReport(anyLong(), anyString()))
                .thenThrow(new IllegalArgumentException("不支持的格式"));

        mockMvc.perform(get("/api/admin/bi/reports/1/export")
                        .param("format", "xml")
                        .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value(500));
    }
}
