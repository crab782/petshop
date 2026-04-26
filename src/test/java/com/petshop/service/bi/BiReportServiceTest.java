package com.petshop.service.bi;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.bi.BiReportDTO;
import com.petshop.entity.bi.BiReport;
import com.petshop.entity.bi.BiReportTemplate;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.bi.BiReportMapper;
import com.petshop.mapper.bi.BiReportTemplateMapper;
import com.petshop.service.bi.impl.BiReportServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * BI 报表服务测试
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 报表服务测试")
class BiReportServiceTest {

    @Mock
    private BiReportMapper biReportMapper;

    @Mock
    private BiReportTemplateMapper biReportTemplateMapper;

    @InjectMocks
    private BiReportServiceImpl biReportService;

    private BiReport testReport;
    private BiReportTemplate testTemplate;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testReport = new BiReport();
        testReport.setId(1L);
        testReport.setReportCode("RPT001");
        testReport.setReportName("测试报表");
        testReport.setReportType("dashboard");
        testReport.setStatus(1);

        testTemplate = new BiReportTemplate();
        testTemplate.setId(1L);
        testTemplate.setTemplateName("默认模板");
        testTemplate.setTemplateType("dashboard");
    }

    @Test
    @DisplayName("分页查询报表 - 成功")
    void testGetReports_Success() {
        Page<BiReport> page = new Page<>(1, 10);
        List<BiReport> reports = new ArrayList<>();
        reports.add(testReport);

        Page<BiReport> mockPage = new Page<>(1, 10);
        mockPage.setRecords(reports);
        mockPage.setTotal(1);

        when(biReportMapper.selectPage(any(Page.class), any()))
                .thenReturn(mockPage);

        Page<BiReport> result = biReportService.getReports(page, "dashboard", null);

        assertNotNull(result);
        assertEquals(1, result.getTotal());
        assertFalse(result.getRecords().isEmpty());
    }

    @Test
    @DisplayName("获取报表详情 - 成功")
    void testGetReportDetail_Success() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);

        BiReport result = biReportService.getReportDetail(1L);

        assertNotNull(result);
        assertEquals("测试报表", result.getReportName());
    }

    @Test
    @DisplayName("获取报表详情 - 不存在")
    void testGetReportDetail_NotFound() {
        when(biReportMapper.selectById(999L)).thenReturn(null);

        assertThrows(BusinessException.class, () -> {
            biReportService.getReportDetail(999L);
        });
    }

    @Test
    @DisplayName("创建报表 - 成功")
    void testCreateReport_Success() {
        BiReportDTO dto = new BiReportDTO();
        dto.setReportName("新报表");
        dto.setReportType("list");
        dto.setBusinessDomain("user");

        when(biReportMapper.selectCount(any())).thenReturn(0L);
        when(biReportMapper.insert(any())).thenReturn(1);

        BiReport result = biReportService.createReport(dto);

        assertNotNull(result);
        verify(biReportMapper).insert(any(BiReport.class));
    }

    @Test
    @DisplayName("创建报表 - 编码重复")
    void testCreateReport_DuplicateCode() {
        BiReportDTO dto = new BiReportDTO();
        dto.setReportCode("RPT001");

        when(biReportMapper.selectCount(any())).thenReturn(1L);

        assertThrows(BusinessException.class, () -> {
            biReportService.createReport(dto);
        });
    }

    @Test
    @DisplayName("更新报表 - 成功")
    void testUpdateReport_Success() {
        BiReportDTO dto = new BiReportDTO();
        dto.setReportName("更新后的报表");

        when(biReportMapper.selectById(1L)).thenReturn(testReport);
        when(biReportMapper.updateById(any())).thenReturn(1);

        BiReport result = biReportService.updateReport(1L, dto);

        assertNotNull(result);
        verify(biReportMapper).updateById(any(BiReport.class));
    }

    @Test
    @DisplayName("更新报表 - 不存在")
    void testUpdateReport_NotFound() {
        BiReportDTO dto = new BiReportDTO();

        when(biReportMapper.selectById(999L)).thenReturn(null);

        assertThrows(BusinessException.class, () -> {
            biReportService.updateReport(999L, dto);
        });
    }

    @Test
    @DisplayName("删除报表 - 成功")
    void testDeleteReport_Success() {
        when(biReportMapper.deleteById(1L)).thenReturn(1);

        biReportService.deleteReport(1L);

        verify(biReportMapper).deleteById(1L);
    }

    @Test
    @DisplayName("发布报表 - 成功")
    void testPublishReport_Success() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);
        when(biReportMapper.updateById(any())).thenReturn(1);

        biReportService.publishReport(1L);

        verify(biReportMapper).updateById(any(BiReport.class));
    }

    @Test
    @DisplayName("下架报表 - 成功")
    void testUnpublishReport_Success() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);
        when(biReportMapper.updateById(any())).thenReturn(1);

        biReportService.unpublishReport(1L);

        verify(biReportMapper).updateById(any(BiReport.class));
    }

    @Test
    @DisplayName("生成分享链接 - 成功")
    void testGenerateShareLink_Success() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);

        String shareLink = biReportService.generateShareLink(1L);

        assertNotNull(shareLink);
        assertTrue(shareLink.contains("share_token="));
    }

    @Test
    @DisplayName("验证分享链接 - 有效")
    void testValidateShareLink_Valid() {
        String token = "test_token_123";
        when(biReportMapper.selectById(1L)).thenReturn(testReport);

        biReportService.generateShareLink(1L);

        boolean valid = biReportService.validateShareLink(token);
        assertTrue(valid);
    }

    @Test
    @DisplayName("导出报表 - PDF")
    void testExportReport_Pdf() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);

        byte[] exported = biReportService.exportReport(1L, "pdf");

        assertNotNull(exported);
    }

    @Test
    @DisplayName("导出报表 - Excel")
    void testExportReport_Excel() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);

        byte[] exported = biReportService.exportReport(1L, "excel");

        assertNotNull(exported);
    }

    @Test
    @DisplayName("导出报表 - CSV")
    void testExportReport_Csv() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);

        byte[] exported = biReportService.exportReport(1L, "csv");

        assertNotNull(exported);
    }

    @Test
    @DisplayName("获取报表模板列表 - 成功")
    void testGetReportTemplates_Success() {
        List<BiReportTemplate> templates = new ArrayList<>();
        templates.add(testTemplate);

        when(biReportTemplateMapper.selectList(any())).thenReturn(templates);

        List<BiReportTemplate> result = biReportService.getReportTemplates("dashboard");

        assertNotNull(result);
        assertEquals(1, result.size());
    }

    @Test
    @DisplayName("获取报表统计 - 成功")
    void testGetReportStatistics_Success() {
        when(biReportMapper.selectCount(any())).thenReturn(100L);

        Map<String, Object> stats = biReportService.getReportStatistics();

        assertNotNull(stats);
        assertTrue(stats.containsKey("total"));
        assertTrue(stats.containsKey("byType"));
    }

    @Test
    @DisplayName("刷新报表数据 - 成功")
    void testRefreshReportData_Success() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);

        biReportService.refreshReportData(1L);

        verify(biReportMapper).updateById(any(BiReport.class));
    }

    @Test
    @DisplayName("克隆报表 - 成功")
    void testCloneReport_Success() {
        when(biReportMapper.selectById(1L)).thenReturn(testReport);
        when(biReportMapper.insert(any())).thenReturn(1);

        BiReport cloned = biReportService.cloneReport(1L, "克隆报表");

        assertNotNull(cloned);
        assertEquals("克隆报表", cloned.getReportName());
    }
}
