package com.petshop.service.risk;

import com.petshop.entity.risk.RiskSensitiveWord;
import com.petshop.mapper.risk.RiskSensitiveWordMapper;
import com.petshop.util.risk.SensitiveWordFilter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

/**
 * 敏感词过滤器测试
 */
class SensitiveWordFilterTest {

    @Mock
    private RiskSensitiveWordMapper sensitiveWordMapper;

    private SensitiveWordFilter sensitiveWordFilter;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        sensitiveWordFilter = new SensitiveWordFilter();
    }

    @Test
    void testReloadSensitiveWords() {
        // 准备测试数据
        List<RiskSensitiveWord> sensitiveWords = Arrays.asList(
                createSensitiveWord("敏感词", "other", "medium"),
                createSensitiveWord("暴力", "violence", "high"),
                createSensitiveWord("诈骗", "fraud", "critical")
        );

        // 重新加载敏感词
        sensitiveWordFilter.reloadSensitiveWords(sensitiveWords);

        // 验证版本号更新
        assertEquals(1, sensitiveWordFilter.getVersion());
    }

    @Test
    void testContainsSensitiveWord() {
        // 准备测试数据
        List<RiskSensitiveWord> sensitiveWords = Arrays.asList(
                createSensitiveWord("敏感词", "other", "medium"),
                createSensitiveWord("暴力", "violence", "high")
        );
        sensitiveWordFilter.reloadSensitiveWords(sensitiveWords);

        // 测试包含敏感词
        assertTrue(sensitiveWordFilter.containsSensitiveWord("这是一段包含敏感词的文本"));
        
        // 测试不包含敏感词
        assertFalse(sensitiveWordFilter.containsSensitiveWord("这是一段正常的文本"));
    }

    @Test
    void testFilter() {
        // 准备测试数据
        List<RiskSensitiveWord> sensitiveWords = Arrays.asList(
                createSensitiveWord("敏感词", "other", "medium")
        );
        sensitiveWordFilter.reloadSensitiveWords(sensitiveWords);

        // 测试过滤
        String text = "这是一段包含敏感词的文本";
        String filtered = sensitiveWordFilter.filter(text);
        
        // 验证敏感词被替换为*
        assertTrue(filtered.contains("***"));
        assertFalse(filtered.contains("敏感词"));
    }

    @Test
    void testDetectSensitiveWords() {
        // 准备测试数据
        List<RiskSensitiveWord> sensitiveWords = Arrays.asList(
                createSensitiveWord("敏感词", "other", "medium"),
                createSensitiveWord("暴力", "violence", "high")
        );
        sensitiveWordFilter.reloadSensitiveWords(sensitiveWords);

        // 测试检测
        String text = "这段文本包含敏感词和暴力内容";
        List<String> detected = sensitiveWordFilter.detectSensitiveWords(text);
        
        // 验证检测结果
        assertEquals(2, detected.size());
        assertTrue(detected.contains("敏感词"));
        assertTrue(detected.contains("暴力"));
    }

    @Test
    void testFilterWithSpaces() {
        // 准备测试数据
        List<RiskSensitiveWord> sensitiveWords = Arrays.asList(
                createSensitiveWord("敏感词", "other", "medium")
        );
        sensitiveWordFilter.reloadSensitiveWords(sensitiveWords);

        // 测试包含空格的敏感词
        String text = "这是一段包含敏 感 词的文本";
        String filtered = sensitiveWordFilter.filter(text);
        
        // 验证敏感词被过滤（忽略空格）
        assertTrue(filtered.contains("***"));
    }

    @Test
    void testEmptyText() {
        // 准备测试数据
        List<RiskSensitiveWord> sensitiveWords = Arrays.asList(
                createSensitiveWord("敏感词", "other", "medium")
        );
        sensitiveWordFilter.reloadSensitiveWords(sensitiveWords);

        // 测试空文本
        assertFalse(sensitiveWordFilter.containsSensitiveWord(""));
        assertEquals("", sensitiveWordFilter.filter(""));
        assertTrue(sensitiveWordFilter.detectSensitiveWords("").isEmpty());
    }

    @Test
    void testNullText() {
        // 准备测试数据
        List<RiskSensitiveWord> sensitiveWords = Arrays.asList(
                createSensitiveWord("敏感词", "other", "medium")
        );
        sensitiveWordFilter.reloadSensitiveWords(sensitiveWords);

        // 测试 null 文本
        assertFalse(sensitiveWordFilter.containsSensitiveWord(null));
        assertNull(sensitiveWordFilter.filter(null));
        assertTrue(sensitiveWordFilter.detectSensitiveWords(null).isEmpty());
    }

    /**
     * 创建测试用的敏感词对象
     */
    private RiskSensitiveWord createSensitiveWord(String word, String category, String level) {
        RiskSensitiveWord sensitiveWord = new RiskSensitiveWord();
        sensitiveWord.setWord(word);
        sensitiveWord.setCategory(category);
        sensitiveWord.setLevel(level);
        sensitiveWord.setStatus("enabled");
        return sensitiveWord;
    }
}
