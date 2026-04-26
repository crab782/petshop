package com.petshop.service.risk;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.BaseTest;
import com.petshop.dto.risk.ContentAuditDTO;
import com.petshop.dto.risk.ContentReportDTO;
import com.petshop.dto.risk.ContentStatisticsDTO;
import com.petshop.entity.risk.RiskContentAudit;
import com.petshop.entity.risk.RiskSensitiveWord;
import com.petshop.service.impl.risk.RiskContentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.mock.mockito.MockBean;
import com.petshop.mapper.risk.RiskContentAuditMapper;
import com.petshop.mapper.risk.RiskSensitiveWordMapper;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * 内容风控 Service 单元测试
 *
 * @author Petshop
 * @since 2026-04-26
 */
@DisplayName("内容风控 Service 测试")
class RiskContentServiceTest extends BaseTest {

    @Autowired
    private RiskContentServiceImpl riskContentService;

    @MockBean
    private RiskContentAuditMapper riskContentAuditMapper;

    @MockBean
    private RiskSensitiveWordMapper riskSensitiveWordMapper;

    private String testContentType;
    private Integer testContentId;
    private String testContentText;

    @BeforeEach
    void setUp() {
        testContentType = "comment";
        testContentId = 1;
        testContentText = "这是一条测试评论内容";
    }

    @Test
    @DisplayName("内容审核 - 审核通过")
    void testAuditContent_Approved() {
        // Given
        when(riskContentAuditMapper.insert(any())).thenReturn(1);
        when(riskContentAuditMapper.updateById(any())).thenReturn(1);
        when(riskSensitiveWordMapper.selectList(any())).thenReturn(List.of());

        // When
        ContentAuditDTO result = riskContentService.auditContent(
                testContentType, testContentId, testContentText, null);

        // Then
        assertNotNull(result);
        assertEquals("approved", result.getAuditStatus());
        verify(riskContentAuditMapper, times(1)).insert(any());
        verify(riskContentAuditMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("内容审核 - 包含敏感词")
    void testAuditContent_ContainsSensitiveWords() {
        // Given
        String sensitiveText = "这是一条包含敏感词的评论内容";
        RiskSensitiveWord sensitiveWord = new RiskSensitiveWord();
        sensitiveWord.setWord("敏感词");
        sensitiveWord.setCategory("test");
        sensitiveWord.setSeverity(1);

        when(riskContentAuditMapper.insert(any())).thenReturn(1);
        when(riskSensitiveWordMapper.selectList(any())).thenReturn(List.of(sensitiveWord));

        // When
        ContentAuditDTO result = riskContentService.auditContent(
                testContentType, testContentId, sensitiveText, null);

        // Then
        assertNotNull(result);
        assertEquals("rejected", result.getAuditStatus());
        assertNotNull(result.getRejectReason());
        assertTrue(result.getRejectReason().contains("敏感词"));
    }

    @Test
    @DisplayName("文本审核 - 通过")
    void testAuditText_Approved() {
        // Given
        String normalText = "这是一条正常的评论内容，没有任何问题";
        when(riskSensitiveWordMapper.selectList(any())).thenReturn(List.of());

        // When
        ContentAuditDTO result = riskContentService.auditText(normalText);

        // Then
        assertNotNull(result);
        assertEquals("approved", result.getAuditStatus());
    }

    @Test
    @DisplayName("文本审核 - 包含敏感词")
    void testAuditText_Rejected() {
        // Given
        String sensitiveText = "包含敏感词的内容";
        RiskSensitiveWord sensitiveWord = new RiskSensitiveWord();
        sensitiveWord.setWord("敏感词");
        sensitiveWord.setCategory("test");
        sensitiveWord.setSeverity(1);

        when(riskSensitiveWordMapper.selectList(any())).thenReturn(List.of(sensitiveWord));

        // When
        ContentAuditDTO result = riskContentService.auditText(sensitiveText);

        // Then
        assertNotNull(result);
        assertEquals("rejected", result.getAuditStatus());
        assertTrue(result.getRejectReason().contains("敏感词"));
    }

    @Test
    @DisplayName("文本审核 - 长度超限")
    void testAuditText_TooLong() {
        // Given
        String longText = "a".repeat(10001);

        // When
        ContentAuditDTO result = riskContentService.auditText(longText);

        // Then
        assertNotNull(result);
        assertEquals("rejected", result.getAuditStatus());
        assertTrue(result.getRejectReason().contains("长度"));
    }

    @Test
    @DisplayName("图片审核")
    void testAuditImage() {
        // Given
        String imageUrl = "http://example.com/image.jpg";

        // When
        ContentAuditDTO result = riskContentService.auditImage(imageUrl);

        // Then
        assertNotNull(result);
        // 图片审核暂未实现，默认通过
        assertEquals("approved", result.getAuditStatus());
    }

    @Test
    @DisplayName("敏感词检测 - 无敏感词")
    void testDetectSensitiveWords_None() {
        // Given
        String normalText = "这是一条正常的评论内容";
        when(riskSensitiveWordMapper.selectList(any())).thenReturn(List.of());

        // When
        List<String> result = riskContentService.detectSensitiveWords(normalText);

        // Then
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("敏感词检测 - 包含敏感词")
    void testDetectSensitiveWords_Found() {
        // Given
        String text = "这是一条包含测试敏感词的内容";
        RiskSensitiveWord sensitiveWord = new RiskSensitiveWord();
        sensitiveWord.setWord("敏感词");
        sensitiveWord.setCategory("test");
        sensitiveWord.setSeverity(1);

        when(riskSensitiveWordMapper.selectList(any())).thenReturn(List.of(sensitiveWord));

        // When
        List<String> result = riskContentService.detectSensitiveWords(text);

        // Then
        assertNotNull(result);
        assertFalse(result.isEmpty());
        assertTrue(result.contains("敏感词"));
    }

    @Test
    @DisplayName("敏感词检测 - 空文本")
    void testDetectSensitiveWords_EmptyText() {
        // Given & When
        List<String> result = riskContentService.detectSensitiveWords("");

        // Then
        assertNotNull(result);
        assertTrue(result.isEmpty());
    }

    @Test
    @DisplayName("添加敏感词 - 成功")
    void testAddSensitiveWord_Success() {
        // Given
        String word = "测试敏感词";
        String category = "test";
        Integer severity = 1;

        when(riskSensitiveWordMapper.selectCount(any())).thenReturn(0L);
        when(riskSensitiveWordMapper.insert(any())).thenReturn(1);

        // When
        boolean result = riskContentService.addSensitiveWord(word, category, severity);

        // Then
        assertTrue(result);
        verify(riskSensitiveWordMapper, times(1)).insert(any());
    }

    @Test
    @DisplayName("添加敏感词 - 已存在")
    void testAddSensitiveWord_AlreadyExists() {
        // Given
        String word = "已存在的敏感词";
        String category = "test";
        Integer severity = 1;

        when(riskSensitiveWordMapper.selectCount(any())).thenReturn(1L);

        // When & Then
        assertThrows(Exception.class, () -> {
            riskContentService.addSensitiveWord(word, category, severity);
        });
    }

    @Test
    @DisplayName("处理内容举报")
    void testHandleContentReport() {
        // Given
        ContentReportDTO reportDTO = new ContentReportDTO();
        reportDTO.setContentType("comment");
        reportDTO.setContentId(1);
        reportDTO.setReportReason("违规内容");
        reportDTO.setReporterId(100);

        when(riskContentAuditMapper.selectOne(any())).thenReturn(null);

        // When
        boolean result = riskContentService.handleContentReport(reportDTO);

        // Then
        assertTrue(result);
    }

    @Test
    @DisplayName("人工审核内容")
    void testAuditContentManual() {
        // Given
        Integer contentId = 1;
        Integer auditorId = 100;
        String status = "approved";
        String rejectReason = "";

        RiskContentAudit audit = new RiskContentAudit();
        audit.setContentId(contentId);

        when(riskContentAuditMapper.selectById(contentId)).thenReturn(audit);
        when(riskContentAuditMapper.updateById(any())).thenReturn(1);

        // When
        boolean result = riskContentService.auditContentManual(contentId, auditorId, status, rejectReason);

        // Then
        assertTrue(result);
        verify(riskContentAuditMapper, times(1)).updateById(any());
    }

    @Test
    @DisplayName("获取待审核内容列表")
    void testGetPendingAudits() {
        // Given
        Page<RiskContentAudit> mockPage = new Page<>(1, 10);
        when(riskContentAuditMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<RiskContentAudit> result = riskContentService.getPendingAudits(
                new Page<>(1, 10), "comment");

        // Then
        assertNotNull(result);
        verify(riskContentAuditMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("内容审核统计")
    void testGetAuditStatistics() {
        // Given
        LocalDateTime startTime = LocalDateTime.now().minusDays(30);
        LocalDateTime endTime = LocalDateTime.now();

        when(riskContentAuditMapper.selectList(any())).thenReturn(List.of());

        // When
        ContentStatisticsDTO result = riskContentService.getAuditStatistics(startTime, endTime);

        // Then
        assertNotNull(result);
    }

    @Test
    @DisplayName("批量添加敏感词")
    void testBatchAddSensitiveWords() {
        // Given
        List<String> words = List.of("测试词 1", "测试词 2");

        when(riskSensitiveWordMapper.selectCount(any())).thenReturn(0L);
        when(riskSensitiveWordMapper.insert(any())).thenReturn(1);

        // When
        int result = riskContentService.batchAddSensitiveWords(words);

        // Then
        assertTrue(result > 0);
    }

    @Test
    @DisplayName("删除敏感词")
    void testDeleteSensitiveWord() {
        // Given
        Integer wordId = 1;
        RiskSensitiveWord sensitiveWord = new RiskSensitiveWord();
        sensitiveWord.setId(wordId);
        sensitiveWord.setWord("测试词");

        when(riskSensitiveWordMapper.selectById(wordId)).thenReturn(sensitiveWord);
        when(riskSensitiveWordMapper.deleteById(wordId)).thenReturn(1);

        // When
        boolean result = riskContentService.deleteSensitiveWord(wordId);

        // Then
        assertTrue(result);
        verify(riskSensitiveWordMapper, times(1)).deleteById(wordId);
    }

    @Test
    @DisplayName("获取敏感词列表")
    void testGetSensitiveWords() {
        // Given
        Page<Object> mockPage = new Page<>(1, 10);
        when(riskSensitiveWordMapper.selectPage(any(), any())).thenReturn(mockPage);

        // When
        Page<?> result = riskContentService.getSensitiveWords(
                new Page<>(1, 10), null, null);

        // Then
        assertNotNull(result);
        verify(riskSensitiveWordMapper, times(1)).selectPage(any(), any());
    }

    @Test
    @DisplayName("内容审核 - 空内容")
    void testAuditContent_EmptyContent() {
        // Given
        when(riskContentAuditMapper.insert(any())).thenReturn(1);
        when(riskContentAuditMapper.updateById(any())).thenReturn(1);

        // When
        ContentAuditDTO result = riskContentService.auditContent(
                testContentType, testContentId, "", null);

        // Then
        assertNotNull(result);
        assertEquals("approved", result.getAuditStatus());
    }

    @Test
    @DisplayName("内容审核 - 文本和图片同时存在")
    void testAuditContent_BothTextAndImage() {
        // Given
        String imageUrl = "http://example.com/image.jpg";
        when(riskContentAuditMapper.insert(any())).thenReturn(1);
        when(riskContentAuditMapper.updateById(any())).thenReturn(1);
        when(riskSensitiveWordMapper.selectList(any())).thenReturn(List.of());

        // When
        ContentAuditDTO result = riskContentService.auditContent(
                testContentType, testContentId, testContentText, imageUrl);

        // Then
        assertNotNull(result);
        assertEquals("approved", result.getAuditStatus());
    }
}
