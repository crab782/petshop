package com.petshop.service.bi;

import com.petshop.entity.bi.BiAnalysisResult;
import com.petshop.mapper.bi.BiAnalysisResultMapper;
import com.petshop.service.bi.impl.BiAnalysisServiceImpl;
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
 * BI 分析服务测试
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("BI 分析服务测试")
class BiAnalysisServiceTest {

    @Mock
    private BiAnalysisResultMapper biAnalysisResultMapper;

    @InjectMocks
    private BiAnalysisServiceImpl biAnalysisService;

    private BiAnalysisResult testAnalysisResult;

    @BeforeEach
    @DisplayName("测试前准备")
    void setUp() {
        testAnalysisResult = new BiAnalysisResult();
        testAnalysisResult.setId(1L);
        testAnalysisResult.setAnalysisType("user");
        testAnalysisResult.setAnalysisName("用户分析");
        testAnalysisResult.setResultData("{\"key\": \"value\"}");
        testAnalysisResult.setStatus("completed");
    }

    @Test
    @DisplayName("获取分析结果列表 - 成功")
    void testGetAnalysisResults_Success() {
        List<BiAnalysisResult> results = new ArrayList<>();
        results.add(testAnalysisResult);

        when(biAnalysisResultMapper.selectList(any()))
                .thenReturn(results);

        List<BiAnalysisResult> resultList = biAnalysisService.getAnalysisResults("user", "completed");

        assertNotNull(resultList);
        assertEquals(1, resultList.size());
        assertEquals("用户分析", resultList.get(0).getAnalysisName());
    }

    @Test
    @DisplayName("获取分析结果列表 - 无条件")
    void testGetAnalysisResults_NoConditions() {
        List<BiAnalysisResult> results = new ArrayList<>();
        when(biAnalysisResultMapper.selectList(any())).thenReturn(results);

        List<BiAnalysisResult> resultList = biAnalysisService.getAnalysisResults(null, null);

        assertNotNull(resultList);
        assertTrue(resultList.isEmpty());
    }

    @Test
    @DisplayName("获取分析结果详情 - 成功")
    void testGetAnalysisResultDetail_Success() {
        when(biAnalysisResultMapper.selectById(1L)).thenReturn(testAnalysisResult);

        BiAnalysisResult result = biAnalysisService.getAnalysisResultDetail(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("user", result.getAnalysisType());
    }

    @Test
    @DisplayName("获取分析结果详情 - 不存在")
    void testGetAnalysisResultDetail_NotFound() {
        when(biAnalysisResultMapper.selectById(999L)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> {
            biAnalysisService.getAnalysisResultDetail(999L);
        });
    }

    @Test
    @DisplayName("执行分析 - 成功")
    void testExecuteAnalysis_Success() {
        Map<String, Object> params = new HashMap<>();
        params.put("startDate", "2024-01-01");
        params.put("endDate", "2024-12-31");

        when(biAnalysisResultMapper.insert(any())).thenReturn(1);

        BiAnalysisResult result = biAnalysisService.executeAnalysis("user", "用户行为分析", params);

        assertNotNull(result);
        verify(biAnalysisResultMapper).insert(any(BiAnalysisResult.class));
    }

    @Test
    @DisplayName("执行分析 - 参数为空")
    void testExecuteAnalysis_EmptyParams() {
        when(biAnalysisResultMapper.insert(any())).thenReturn(1);

        BiAnalysisResult result = biAnalysisService.executeAnalysis("merchant", "商家分析", new HashMap<>());

        assertNotNull(result);
        assertEquals("pending", result.getStatus());
    }

    @Test
    @DisplayName("更新分析结果 - 成功")
    void testUpdateAnalysisResult_Success() {
        when(biAnalysisResultMapper.selectById(1L)).thenReturn(testAnalysisResult);
        when(biAnalysisResultMapper.updateById(any())).thenReturn(1);

        Map<String, Object> newData = new HashMap<>();
        newData.put("updated", true);

        BiAnalysisResult result = biAnalysisService.updateAnalysisResult(1L, "completed", newData);

        assertNotNull(result);
        assertEquals("completed", result.getStatus());
        verify(biAnalysisResultMapper).updateById(any(BiAnalysisResult.class));
    }

    @Test
    @DisplayName("删除分析结果 - 成功")
    void testDeleteAnalysisResult_Success() {
        when(biAnalysisResultMapper.deleteById(1L)).thenReturn(1);

        biAnalysisService.deleteAnalysisResult(1L);

        verify(biAnalysisResultMapper).deleteById(1L);
    }

    @Test
    @DisplayName("清理过期分析结果 - 成功")
    void testCleanExpiredAnalysisResults_Success() {
        when(biAnalysisResultMapper.delete(any())).thenReturn(10);

        int deleted = biAnalysisService.cleanExpiredAnalysisResults(30);

        assertEquals(10, deleted);
        verify(biAnalysisResultMapper).delete(any());
    }

    @Test
    @DisplayName("获取分析统计 - 成功")
    void testGetAnalysisStatistics_Success() {
        when(biAnalysisResultMapper.selectCount(any())).thenReturn(50L);

        Map<String, Object> stats = biAnalysisService.getAnalysisStatistics();

        assertNotNull(stats);
        assertTrue(stats.containsKey("total"));
    }

    @Test
    @DisplayName("重新执行分析 - 成功")
    void testReexecuteAnalysis_Success() {
        when(biAnalysisResultMapper.selectById(1L)).thenReturn(testAnalysisResult);
        when(biAnalysisResultMapper.insert(any())).thenReturn(1);

        BiAnalysisResult result = biAnalysisService.reexecuteAnalysis(1L);

        assertNotNull(result);
        assertEquals("pending", result.getStatus());
    }

    @Test
    @DisplayName("重新执行分析 - 原结果不存在")
    void testReexecuteAnalysis_NotFound() {
        when(biAnalysisResultMapper.selectById(999L)).thenReturn(null);

        assertThrows(RuntimeException.class, () -> {
            biAnalysisService.reexecuteAnalysis(999L);
        });
    }

    @Test
    @DisplayName("导出分析结果 - 成功")
    void testExportAnalysisResult_Success() {
        when(biAnalysisResultMapper.selectById(1L)).thenReturn(testAnalysisResult);

        byte[] exported = biAnalysisService.exportAnalysisResult(1L, "json");

        assertNotNull(exported);
        assertTrue(exported.length > 0);
    }

    @Test
    @DisplayName("导出分析结果 - 不支持的格式")
    void testExportAnalysisResult_UnsupportedFormat() {
        assertThrows(IllegalArgumentException.class, () -> {
            biAnalysisService.exportAnalysisResult(1L, "xml");
        });
    }

    @Test
    @DisplayName("获取分析类型列表 - 成功")
    void testGetAnalysisTypes_Success() {
        List<String> types = biAnalysisService.getAnalysisTypes();

        assertNotNull(types);
        assertFalse(types.isEmpty());
    }

    @Test
    @DisplayName("验证分析参数 - 有效")
    void testValidateAnalysisParameters_Valid() {
        Map<String, Object> params = new HashMap<>();
        params.put("startDate", "2024-01-01");
        params.put("endDate", "2024-12-31");

        boolean valid = biAnalysisService.validateAnalysisParameters(params);

        assertTrue(valid);
    }

    @Test
    @DisplayName("验证分析参数 - 无效")
    void testValidateAnalysisParameters_Invalid() {
        Map<String, Object> params = new HashMap<>();
        params.put("startDate", "2024-12-31");
        params.put("endDate", "2024-01-01");

        boolean valid = biAnalysisService.validateAnalysisParameters(params);

        assertFalse(valid);
    }
}
