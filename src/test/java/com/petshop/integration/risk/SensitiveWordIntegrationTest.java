package com.petshop.integration.risk;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.entity.risk.SensitiveWord;
import com.petshop.mapper.risk.SensitiveWordMapper;
import com.petshop.service.risk.SensitiveWordService;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * 敏感词过滤集成测试
 * 测试敏感词的创建、批量导入、检测和过滤功能
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@DisplayName("敏感词过滤集成测试")
class SensitiveWordIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private SensitiveWordMapper sensitiveWordMapper;

    @Autowired
    private SensitiveWordService sensitiveWordService;

    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        // 清理之前的测试数据
        sensitiveWordMapper.delete(null);

        // 获取管理员 Token
        adminToken = loginAdmin("admin", "admin123");
    }

    @Nested
    @DisplayName("敏感词 CRUD 操作测试")
    class SensitiveWordCRUDTests {

        @Test
        @DisplayName("测试创建单个敏感词")
        void testCreateSingleSensitiveWord() throws Exception {
            String requestBody = """
                {
                    "word": "测试敏感词",
                    "wordType": "custom",
                    "sensitivityLevel": "medium",
                    "matchPattern": "exact",
                    "replacement": "***",
                    "enabled": true
                }
                """;

            mockMvc.perform(post("/api/admin/risk/content/sensitive-words")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.word").value("测试敏感词"))
                    .andExpect(jsonPath("$.data.wordType").value("custom"))
                    .andExpect(jsonPath("$.data.sensitivityLevel").value("medium"));
        }

        @Test
        @DisplayName("测试创建敏感词 - 必填字段验证")
        void testCreateSensitiveWord_Validation() throws Exception {
            // 缺少必填字段 word
            String requestBody = """
                {
                    "wordType": "custom",
                    "sensitivityLevel": "medium"
                }
                """;

            mockMvc.perform(post("/api/admin/risk/content/sensitive-words")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().is4xxClientError());
        }

        @Test
        @DisplayName("测试更新敏感词")
        void testUpdateSensitiveWord() throws Exception {
            // 1. 先创建敏感词
            SensitiveWord word = createSensitiveWord("原词", "custom", "low");

            // 2. 更新敏感词
            String requestBody = String.format("""
                {
                    "id": %d,
                    "word": "更新后的词",
                    "wordType": "custom",
                    "sensitivityLevel": "high",
                    "matchPattern": "fuzzy",
                    "replacement": "XXX",
                    "enabled": false
                }
                """, word.getId());

            mockMvc.perform(put("/api/admin/risk/content/sensitive-words")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.word").value("更新后的词"))
                    .andExpect(jsonPath("$.data.sensitivityLevel").value("high"))
                    .andExpect(jsonPath("$.data.enabled").value(false));
        }

        @Test
        @DisplayName("测试删除敏感词")
        void testDeleteSensitiveWord() throws Exception {
            // 1. 先创建敏感词
            SensitiveWord word = createSensitiveWord("待删除的词", "custom", "low");

            // 2. 删除敏感词
            mockMvc.perform(delete("/api/admin/risk/content/sensitive-words/" + word.getId())
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            // 3. 验证已删除
            SensitiveWord deletedWord = sensitiveWordMapper.selectById(word.getId());
            assertNull(deletedWord, "敏感词应该已被删除");
        }

        @Test
        @DisplayName("测试查询敏感词列表")
        void testGetSensitiveWordList() throws Exception {
            // 1. 创建多个敏感词
            createSensitiveWord("敏感词 1", "political", "high");
            createSensitiveWord("敏感词 2", "porn", "high");
            createSensitiveWord("敏感词 3", "custom", "medium");

            // 2. 查询列表
            mockMvc.perform(get("/api/admin/risk/content/sensitive-words")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("page", "1")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200))
                    .andExpect(jsonPath("$.data.records").isArray())
                    .andExpect(jsonPath("$.data.total").value(3));
        }

        @Test
        @DisplayName("测试按类型筛选敏感词")
        void testFilterSensitiveWordsByType() throws Exception {
            // 1. 创建不同类型的敏感词
            createSensitiveWord("政治敏感词", "political", "high");
            createSensitiveWord("色情敏感词", "porn", "high");
            createSensitiveWord("自定义敏感词", "custom", "medium");
            createSensitiveWord("另一个自定义词", "custom", "low");

            // 2. 按类型筛选
            mockMvc.perform(get("/api/admin/risk/content/sensitive-words")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("wordType", "custom")
                            .param("page", "1")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.records").isArray())
                    .andExpect(jsonPath("$.data.total").value(2));
        }

        @Test
        @DisplayName("测试按敏感级别筛选敏感词")
        void testFilterSensitiveWordsByLevel() throws Exception {
            // 1. 创建不同级别的敏感词
            createSensitiveWord("高级敏感词", "political", "high");
            createSensitiveWord("另一个高级词", "violence", "high");
            createSensitiveWord("中级敏感词", "custom", "medium");
            createSensitiveWord("低级敏感词", "ad", "low");

            // 2. 按级别筛选
            mockMvc.perform(get("/api/admin/risk/content/sensitive-words")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("sensitivityLevel", "high")
                            .param("page", "1")
                            .param("size", "10"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.data.total").value(2));
        }
    }

    @Nested
    @DisplayName("敏感词检测功能测试")
    class SensitiveWordDetectionTests {

        @Test
        @DisplayName("测试文本敏感词检测")
        void testTextSensitiveWordDetection() throws Exception {
            // 1. 创建敏感词
            createSensitiveWord("敏感词", "custom", "medium");
            createSensitiveWord("违规", "custom", "high");

            // 2. 检测文本
            String text = "这段文本包含敏感词和违规内容";
            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(text);

            // 3. 验证检测结果
            assertNotNull(detectedWords);
            assertEquals(2, detectedWords.size(), "应该检测到 2 个敏感词");
            assertTrue(detectedWords.contains("敏感词"));
            assertTrue(detectedWords.contains("违规"));
        }

        @Test
        @DisplayName("测试文本不包含敏感词")
        void testTextWithoutSensitiveWords() throws Exception {
            // 1. 创建敏感词
            createSensitiveWord("敏感词", "custom", "medium");

            // 2. 检测正常文本
            String text = "这是一段正常的文本，没有任何违规内容";
            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(text);

            // 3. 验证
            assertNotNull(detectedWords);
            assertTrue(detectedWords.isEmpty(), "正常文本不应该检测到敏感词");
        }

        @Test
        @DisplayName("测试模糊匹配模式")
        void testFuzzyMatchPattern() throws Exception {
            // 1. 创建模糊匹配的敏感词
            SensitiveWord word = new SensitiveWord();
            word.setWord("敏感");
            word.setWordType("custom");
            word.setSensitivityLevel("medium");
            word.setMatchPattern("fuzzy");
            word.setEnabled(true);
            sensitiveWordMapper.insert(word);

            // 2. 检测包含敏感词变体的文本
            String text = "这段内容有点敏~感~";
            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(text);

            // 3. 验证模糊匹配
            assertFalse(detectedWords.isEmpty(), "模糊匹配应该检测到变体敏感词");
        }

        @Test
        @DisplayName("测试精确匹配模式")
        void testExactMatchPattern() throws Exception {
            // 1. 创建精确匹配的敏感词
            createSensitiveWord("精确词", "custom", "medium");

            // 2. 检测包含精确词的文本
            String exactText = "这段文本包含精确词";
            List<String> exactDetected = sensitiveWordService.detectSensitiveWords(exactText);
            assertTrue(exactDetected.contains("精确词"), "精确匹配应该检测到完整词");

            // 3. 检测包含变体的文本
            String variantText = "这段文本包含精~确~词";
            List<String> variantDetected = sensitiveWordService.detectSensitiveWords(variantText);
            // 精确匹配不应该检测到变体
        }

        @Test
        @DisplayName("测试空文本检测")
        void testEmptyTextDetection() throws Exception {
            createSensitiveWord("敏感词", "custom", "medium");

            List<String> detectedWords = sensitiveWordService.detectSensitiveWords("");
            assertTrue(detectedWords.isEmpty(), "空文本不应该检测到敏感词");
        }

        @Test
        @DisplayName("测试 null 文本检测")
        void testNullTextDetection() throws Exception {
            createSensitiveWord("敏感词", "custom", "medium");

            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(null);
            assertTrue(detectedWords.isEmpty(), "null 文本不应该检测到敏感词");
        }
    }

    @Nested
    @DisplayName("敏感词过滤功能测试")
    class SensitiveWordFilterTests {

        @Test
        @DisplayName("测试文本过滤 - 替换为星号")
        void testTextFilter_ReplaceWithAsterisks() throws Exception {
            // 1. 创建敏感词
            createSensitiveWord("敏感词", "custom", "medium");

            // 2. 过滤文本
            String originalText = "这段文本包含敏感词";
            String filteredText = sensitiveWordService.filterText(originalText);

            // 3. 验证过滤结果
            assertFalse(filteredText.contains("敏感词"), "过滤后的文本不应包含敏感词");
            assertTrue(filteredText.contains("***"), "敏感词应该被替换为星号");
        }

        @Test
        @DisplayName("测试文本过滤 - 自定义替换词")
        void testTextFilter_CustomReplacement() throws Exception {
            // 1. 创建带自定义替换词的敏感词
            SensitiveWord word = new SensitiveWord();
            word.setWord("脏话");
            word.setWordType("abuse");
            word.setSensitivityLevel("medium");
            word.setMatchPattern("exact");
            word.setReplacement("文明语");
            word.setEnabled(true);
            sensitiveWordMapper.insert(word);

            // 2. 过滤文本
            String originalText = "不要说脏话";
            String filteredText = sensitiveWordService.filterText(originalText);

            // 3. 验证自定义替换
            assertTrue(filteredText.contains("文明语"), "应该使用自定义替换词");
            assertFalse(filteredText.contains("脏话"), "不应包含原敏感词");
        }

        @Test
        @DisplayName("测试多个敏感词过滤")
        void testMultipleSensitiveWordsFilter() throws Exception {
            // 1. 创建多个敏感词
            createSensitiveWord("敏感词 1", "custom", "medium");
            createSensitiveWord("敏感词 2", "custom", "medium");
            createSensitiveWord("敏感词 3", "custom", "medium");

            // 2. 过滤包含多个敏感词的文本
            String originalText = "文本包含敏感词 1 和敏感词 2 还有敏感词 3";
            String filteredText = sensitiveWordService.filterText(originalText);

            // 3. 验证所有敏感词都被过滤
            assertFalse(filteredText.contains("敏感词 1"));
            assertFalse(filteredText.contains("敏感词 2"));
            assertFalse(filteredText.contains("敏感词 3"));
            assertTrue(filteredText.contains("***"));
        }

        @Test
        @DisplayName("测试过滤不存在的敏感词")
        void testFilterNonExistentSensitiveWord() throws Exception {
            createSensitiveWord("敏感词", "custom", "medium");

            String normalText = "这是一段正常的文本";
            String filteredText = sensitiveWordService.filterText(normalText);

            assertEquals(normalText, filteredText, "正常文本过滤后应该保持不变");
        }
    }

    @Nested
    @DisplayName("批量导入敏感词测试")
    class BatchImportTests {

        @Test
        @DisplayName("测试批量导入敏感词")
        void testBatchImport() throws Exception {
            // 准备批量导入数据
            String requestBody = """
                [
                    {
                        "word": "批量词 1",
                        "wordType": "custom",
                        "sensitivityLevel": "low",
                        "matchPattern": "exact",
                        "enabled": true
                    },
                    {
                        "word": "批量词 2",
                        "wordType": "custom",
                        "sensitivityLevel": "medium",
                        "matchPattern": "exact",
                        "enabled": true
                    },
                    {
                        "word": "批量词 3",
                        "wordType": "ad",
                        "sensitivityLevel": "low",
                        "matchPattern": "exact",
                        "enabled": true
                    }
                ]
                """;

            mockMvc.perform(post("/api/admin/risk/content/sensitive-words/batch")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));

            // 验证导入结果
            List<SensitiveWord> allWords = sensitiveWordMapper.selectList(null);
            long batchImportedCount = allWords.stream()
                    .filter(w -> w.getWord().startsWith("批量词"))
                    .count();

            assertEquals(3, batchImportedCount, "应该成功导入 3 个批量敏感词");
        }

        @Test
        @DisplayName("测试批量导入 - 部分失败")
        void testBatchImport_PartialFailure() throws Exception {
            // 准备包含无效数据的批量导入
            String requestBody = """
                [
                    {
                        "word": "有效词 1",
                        "wordType": "custom",
                        "sensitivityLevel": "low",
                        "enabled": true
                    },
                    {
                        "wordType": "custom"
                    },
                    {
                        "word": "有效词 2",
                        "wordType": "custom",
                        "sensitivityLevel": "medium",
                        "enabled": true
                    }
                ]
                """;

            // 批量导入应该处理有效数据，跳过无效数据
            mockMvc.perform(post("/api/admin/risk/content/sensitive-words/batch")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().is4xxClientError());
        }

        @Test
        @DisplayName("测试批量导入 - 空列表")
        void testBatchImport_EmptyList() throws Exception {
            String requestBody = "[]";

            mockMvc.perform(post("/api/admin/risk/content/sensitive-words/batch")
                            .header("Authorization", "Bearer " + adminToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(requestBody))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.code").value(200));
        }
    }

    @Nested
    @DisplayName("敏感词性能测试")
    class PerformanceTests {

        @Test
        @DisplayName("测试大量敏感词的检测性能")
        void testLargeNumberOfSensitiveWords() throws Exception {
            // 创建 1000 个敏感词
            for (int i = 0; i < 1000; i++) {
                createSensitiveWord("敏感词" + i, "custom", "low");
            }

            // 性能测试：检测包含多个敏感词的文本
            String testText = "文本包含敏感词 100、敏感词 500 和敏感词 999";

            long startTime = System.currentTimeMillis();
            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(testText);
            long endTime = System.currentTimeMillis();

            long duration = endTime - startTime;

            // 验证检测性能（应该在 100ms 内完成）
            assertTrue(duration < 100, "检测应该在 100ms 内完成，实际耗时：" + duration + "ms");
            assertEquals(3, detectedWords.size(), "应该检测到 3 个敏感词");
        }

        @Test
        @DisplayName("测试重复检测性能")
        void testRepeatedDetectionPerformance() throws Exception {
            // 创建敏感词
            createSensitiveWord("性能测试词", "custom", "low");

            String testText = "这是一段包含性能测试词的文本";

            // 重复检测 100 次
            long startTime = System.currentTimeMillis();
            for (int i = 0; i < 100; i++) {
                sensitiveWordService.detectSensitiveWords(testText);
            }
            long endTime = System.currentTimeMillis();

            long duration = endTime - startTime;

            // 100 次检测应该在 500ms 内完成
            assertTrue(duration < 500, "100 次检测应该在 500ms 内完成，实际耗时：" + duration + "ms");
        }
    }

    @Nested
    @DisplayName("敏感词启用/禁用测试")
    class EnableDisableTests {

        @Test
        @DisplayName("测试禁用敏感词后不再检测")
        void testDisabledSensitiveWordNotDetected() throws Exception {
            // 1. 创建并禁用敏感词
            SensitiveWord word = createSensitiveWord("已禁用的词", "custom", "medium");
            word.setEnabled(false);
            sensitiveWordMapper.updateById(word);

            // 2. 检测包含已禁用敏感词的文本
            String text = "这段文本包含已禁用的词";
            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(text);

            // 3. 验证禁用的敏感词不被检测
            assertFalse(detectedWords.contains("已禁用的词"), "禁用的敏感词不应该被检测到");
        }

        @Test
        @DisplayName("测试启用敏感词后可以检测")
        void testEnabledSensitiveWordDetected() throws Exception {
            // 1. 创建敏感词（默认启用）
            createSensitiveWord("已启用的词", "custom", "medium");

            // 2. 检测文本
            String text = "这段文本包含已启用的词";
            List<String> detectedWords = sensitiveWordService.detectSensitiveWords(text);

            // 3. 验证启用的敏感词被检测
            assertTrue(detectedWords.contains("已启用的词"), "启用的敏感词应该被检测到");
        }
    }

    // ==================== 辅助方法 ====================

    private SensitiveWord createSensitiveWord(String word, String type, String level) {
        SensitiveWord sensitiveWord = new SensitiveWord();
        sensitiveWord.setWord(word);
        sensitiveWord.setWordType(type);
        sensitiveWord.setSensitivityLevel(level);
        sensitiveWord.setMatchPattern("exact");
        sensitiveWord.setEnabled(true);
        sensitiveWordMapper.insert(sensitiveWord);
        return sensitiveWord;
    }

    private String loginAdmin(String username, String password) throws Exception {
        String requestBody = String.format("""
            {
                "username": "%s",
                "password": "%s"
            }
            """, username, password);

        var result = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(requestBody))
                .andExpect(status().isOk())
                .andReturn();

        String responseBody = result.getResponse().getContentAsString();
        var response = objectMapper.readValue(responseBody, com.petshop.dto.response.ApiResponse.class);
        @SuppressWarnings("unchecked")
        java.util.Map<String, Object> data = (java.util.Map<String, Object>) response.getData();
        return (String) data.get("token");
    }
}
